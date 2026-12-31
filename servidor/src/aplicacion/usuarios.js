import { conflicto, invalido, noExiste, sinSesion } from '../dominio/errores.js';

const ROLES = ['estudiante', 'laboratorista', 'coordinador'];

const publico = ({ clave, ...resto }) => resto;

export function casosUsuarios({ usuarios, claves, tokens, sucesos }) {
  return {
    async iniciarSesion({ codigo, clave }) {
      const usuario = usuarios.porCodigo(String(codigo ?? '').trim());
      const correcta = usuario && (await claves.comparar(String(clave ?? ''), usuario.clave));
      if (!correcta || !usuario.activo) throw sinSesion('Código o clave incorrectos');
      return { token: tokens.emitir(usuario), usuario: publico(usuario) };
    },

    autenticar(token) {
      const id = tokens.leer(token);
      const usuario = id && usuarios.porId(id);
      if (!usuario || !usuario.activo) throw sinSesion('La sesión no es válida o ya venció');
      return publico(usuario);
    },

    listar: () => usuarios.listar().map(publico),

    async registrar(actor, datos) {
      const nuevo = {};
      for (const campo of ['codigo', 'nombre', 'correo']) {
        nuevo[campo] = String(datos[campo] ?? '').trim();
        if (!nuevo[campo]) throw invalido(`Falta el campo ${campo}`);
      }
      if (!nuevo.correo.includes('@')) throw invalido('El correo no es válido');
      if (!ROLES.includes(datos.rol)) throw invalido('Rol desconocido');
      if (String(datos.clave ?? '').length < 8) throw invalido('La clave debe tener al menos 8 caracteres');
      if (usuarios.existe(nuevo.codigo, nuevo.correo)) throw conflicto('El código o el correo ya están registrados');

      const id = usuarios.crear({ ...nuevo, rol: datos.rol, clave: await claves.cifrar(datos.clave) });
      const usuario = publico(usuarios.porId(id));
      sucesos.emit('usuario.registrado', { usuario, actor });
      return usuario;
    },

    activar(actor, id, activo) {
      if (id === actor.id) throw conflicto('No puedes desactivar tu propia cuenta');
      if (!usuarios.porId(id)) throw noExiste('Ese usuario no existe');
      usuarios.activar(id, Boolean(activo));
      const usuario = publico(usuarios.porId(id));
      sucesos.emit(activo ? 'usuario.activado' : 'usuario.desactivado', { usuario, actor });
      return usuario;
    },
  };
}
