import { api } from '../api.js';
import { avisar, campo, dialogo, h, intentar, tabla } from '../dom.js';

const ROLES = { estudiante: 'Estudiante', laboratorista: 'Laboratorista', coordinador: 'Coordinador' };

export async function vistaUsuarios(raiz, usuario) {
  const lista = h('div');

  async function cargar() {
    const usuarios = await api.usuarios();
    lista.replaceChildren(tabla(['Código', 'Nombre', 'Rol', 'Estado', ''], usuarios.map((u) =>
      h('tr', {},
        h('td', {}, u.codigo),
        h('td', {}, u.nombre, h('small', {}, u.correo)),
        h('td', {}, ROLES[u.rol]),
        h('td', {}, h('span', { class: `estado ${u.activo ? 'bien' : 'neutro'}` }, u.activo ? 'Activo' : 'Inactivo')),
        h('td', { class: 'acciones' }, u.id !== usuario.id && h('button', {
          onclick: () => intentar(() => api.activarUsuario(u.id, !u.activo)).then(cargar),
        }, u.activo ? 'Desactivar' : 'Activar')))), 'No hay usuarios'));
  }

  const nuevo = () => dialogo('Nuevo usuario', [
    campo('Código', 'codigo'),
    campo('Nombre completo', 'nombre'),
    campo('Correo', 'correo', { type: 'email' }),
    h('label', {}, 'Rol', h('select', { name: 'rol' }, Object.entries(ROLES).map(([v, t]) => h('option', { value: v }, t)))),
    campo('Clave inicial', 'clave', { type: 'password', minlength: 8, autocomplete: 'new-password' }),
  ], 'Crear', async (datos) => {
    await api.crearUsuario(datos);
    avisar('Usuario creado');
    cargar();
  });

  raiz.append(
    h('div', { class: 'cabeza' }, h('h1', {}, 'Usuarios'), h('button', { class: 'principal', onclick: nuevo }, 'Nuevo usuario')),
    lista);
  await cargar();
}
