import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { casosPrestamos } from '../src/aplicacion/prestamos.js';

const ana = { id: 1, rol: 'estudiante' };
const luis = { id: 2, rol: 'estudiante' };
const lab = { id: 9, rol: 'laboratorista' };

function armar() {
  let ahora = new Date('2026-03-02T13:00:00Z');
  const filas = [];
  const inventario = new Map([1, 2, 3, 4].map((id) => [id, { id, placa: `EQ-${id}`, estado: 'disponible' }]));
  const vigente = (p) => ['solicitado', 'entregado'].includes(p.estado);
  const prestamos = {
    porId: (id) => filas[id - 1] && { ...filas[id - 1] },
    crear: (p) => filas.push({ ...p, id: filas.length + 1, estado: 'solicitado' }),
    actualizar: (p) => (filas[p.id - 1] = { ...p }),
    activosDe: (id) => filas.filter((p) => p.usuarioId === id && vigente(p)),
    vigentesDeEquipo: (id) => filas.filter((p) => p.equipoId === id && vigente(p)),
    listar: ({ usuarioId }) => filas.filter((p) => !usuarioId || p.usuarioId === usuarioId),
    caducar: (iso) => filas.forEach((p) => p.estado === 'solicitado' && p.hasta < iso && (p.estado = 'caducado')),
  };
  const equipos = {
    porId: (id) => inventario.get(id),
    cambiarEstado: (id, estado) => (inventario.get(id).estado = estado),
  };
  const vistos = [];
  const sucesos = new EventEmitter();
  sucesos.on('prestamo.entregado', (s) => vistos.push(s));
  const casos = casosPrestamos({ prestamos, equipos, usuarios: {}, sucesos, reloj: () => ahora });
  return { casos, equipos, vistos, irA: (iso) => (ahora = new Date(iso)) };
}

const martes = { desde: '2026-03-03T13:00:00Z', hasta: '2026-03-04T13:00:00Z' };

test('no se reserva dos veces el mismo horario', () => {
  const { casos } = armar();
  casos.solicitar(ana, { equipoId: 1, ...martes });
  assert.throws(() => casos.solicitar(luis, { equipoId: 1, ...martes }), /ya está reservado/);
  assert.equal(casos.solicitar(luis, { equipoId: 2, ...martes }).estado, 'solicitado');
});

test('el cuarto préstamo se rechaza', () => {
  const { casos } = armar();
  for (const equipoId of [1, 2, 3]) casos.solicitar(ana, { equipoId, ...martes });
  assert.throws(() => casos.solicitar(ana, { equipoId: 4, ...martes }), /3 préstamos/);
});

test('entrega y devolución con daño dejan el equipo en mantenimiento', () => {
  const { casos, equipos, vistos } = armar();
  const { id } = casos.solicitar(ana, { equipoId: 1, ...martes });
  casos.entregar(lab, id);
  assert.equal(vistos.length, 1);
  const final = casos.devolver(lab, id, { conDano: true, observacion: 'Pantalla rota' });
  assert.equal(final.observacion, 'Pantalla rota');
  assert.equal(equipos.porId(1).estado, 'mantenimiento');
});

test('no se entrega un equipo que sigue en manos de otra persona', () => {
  const { casos, irA } = armar();
  const a = casos.solicitar(ana, { equipoId: 1, ...martes });
  const b = casos.solicitar(luis, { equipoId: 1, desde: '2026-03-04T13:00:00Z', hasta: '2026-03-05T13:00:00Z' });
  casos.entregar(lab, a.id);
  irA('2026-03-04T14:00:00Z');
  assert.throws(() => casos.entregar(lab, b.id), /no ha sido devuelto/);
  assert.throws(() => casos.solicitar(ana, { equipoId: 2, desde: '2026-03-06T13:00Z', hasta: '2026-03-07T13:00Z' }), /vencido/);
});

test('una reserva que nadie recogió caduca y libera el cupo', () => {
  const { casos, irA } = armar();
  casos.solicitar(ana, { equipoId: 1, ...martes });
  irA('2026-03-10T13:00:00Z');
  assert.equal(casos.listar(ana)[0].estado, 'caducado');
});

test('nadie cancela la solicitud de otro estudiante', () => {
  const { casos } = armar();
  const { id } = casos.solicitar(ana, { equipoId: 1, ...martes });
  assert.throws(() => casos.cancelar(luis, id), /propias/);
  assert.equal(casos.cancelar(ana, id).estado, 'cancelado');
});
