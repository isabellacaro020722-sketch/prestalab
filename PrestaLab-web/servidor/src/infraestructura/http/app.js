import express from 'express';
import { ErrorDominio, prohibido, sinSesion } from '../../dominio/errores.js';

const CODIGOS = { invalido: 400, sin_sesion: 401, prohibido: 403, no_existe: 404, conflicto: 409 };
const PERSONAL = ['laboratorista', 'coordinador'];

export function crearApp({ prestamos, equipos, usuarios, reportes, reloj, carpetaWeb }) {
  const app = express();
  const api = express.Router();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '50kb' }));

  const responder = (caso, codigo = 200) => async (req, res, next) => {
    try {
      res.status(codigo).json(await caso(req));
    } catch (e) {
      next(e);
    }
  };

  const solo = (...roles) => (req, res, next) =>
    next(roles.includes(req.actor.rol) ? undefined : prohibido('Tu rol no tiene permiso para esta acción'));

  api.get('/salud', (req, res) => res.json({ estado: 'ok' }));
  api.post('/sesion', responder((req) => usuarios.iniciarSesion(req.body)));

  api.use((req, res, next) => {
    try {
      const [tipo, token] = (req.get('authorization') ?? '').split(' ');
      if (tipo !== 'Bearer' || !token) throw sinSesion('Debes iniciar sesión');
      req.actor = usuarios.autenticar(token);
      next();
    } catch (e) {
      next(e);
    }
  });

  api.param('id', (req, res, next, valor) => {
    req.id = Number(valor);
    next(Number.isInteger(req.id) ? undefined : new ErrorDominio('invalido', 'Identificador no válido'));
  });

  api.get('/equipos', responder((req) => equipos.listar(req.query)));
  api.get('/equipos/categorias', responder(() => equipos.categorias()));
  api.get('/equipos/:id/agenda', responder((req) => prestamos.agenda(req.id)));
  api.post('/equipos', solo('coordinador'), responder((req) => equipos.registrar(req.actor, req.body), 201));
  api.put('/equipos/:id', solo('coordinador'), responder((req) => equipos.editar(req.actor, req.id, req.body)));
  api.put('/equipos/:id/estado', solo(...PERSONAL),
    responder((req) => equipos.cambiarEstado(req.actor, req.id, req.body.estado)));

  api.get('/prestamos', responder((req) => prestamos.listar(req.actor, req.query)));
  api.post('/prestamos', responder((req) => prestamos.solicitar(req.actor, req.body), 201));
  api.post('/prestamos/:id/entrega', solo(...PERSONAL), responder((req) => prestamos.entregar(req.actor, req.id)));
  api.post('/prestamos/:id/devolucion', solo(...PERSONAL),
    responder((req) => prestamos.devolver(req.actor, req.id, req.body)));
  api.post('/prestamos/:id/cancelacion', responder((req) => prestamos.cancelar(req.actor, req.id)));

  api.get('/usuarios', solo('coordinador'), responder(() => usuarios.listar()));
  api.post('/usuarios', solo('coordinador'), responder((req) => usuarios.registrar(req.actor, req.body), 201));
  api.put('/usuarios/:id/activo', solo('coordinador'),
    responder((req) => usuarios.activar(req.actor, req.id, req.body.activo)));

  api.get('/reportes/resumen', solo(...PERSONAL), responder(() => reportes.resumen(reloj().toISOString())));
  api.get('/reportes/bitacora', solo('coordinador'), responder(() => reportes.bitacora()));

  api.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

  app.use('/api', api);
  if (carpetaWeb) app.use(express.static(carpetaWeb));

  app.use((e, req, res, next) => {
    if (e instanceof ErrorDominio) return res.status(CODIGOS[e.tipo]).json({ error: e.message });
    if (e.type === 'entity.parse.failed') return res.status(400).json({ error: 'El cuerpo no es JSON válido' });
    console.error(e);
    res.status(500).json({ error: 'Error interno del servidor' });
  });

  return app;
}
