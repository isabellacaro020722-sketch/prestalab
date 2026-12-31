import { sesion } from './api.js';
import { avisar, h } from './dom.js';
import { vistaIngreso } from './vistas/ingreso.js';
import { vistaPanel } from './vistas/panel.js';
import { vistaEquipos } from './vistas/equipos.js';
import { vistaPrestamos } from './vistas/prestamos.js';
import { vistaUsuarios } from './vistas/usuarios.js';

const RUTAS = {
  panel: { titulo: 'Panel', vista: vistaPanel, roles: ['laboratorista', 'coordinador'] },
  equipos: { titulo: 'Equipos', vista: vistaEquipos, roles: ['estudiante', 'laboratorista', 'coordinador'] },
  prestamos: { titulo: 'Préstamos', vista: vistaPrestamos, roles: ['estudiante', 'laboratorista', 'coordinador'] },
  usuarios: { titulo: 'Usuarios', vista: vistaUsuarios, roles: ['coordinador'] },
};

const app = document.getElementById('app');

async function pintar() {
  const usuario = sesion.leer()?.usuario;
  if (!usuario) return app.replaceChildren(vistaIngreso(pintar));

  const permitidas = Object.entries(RUTAS).filter(([, r]) => r.roles.includes(usuario.rol));
  const pedida = location.hash.slice(2);
  const [nombre, ruta] = permitidas.find(([n]) => n === pedida) ?? permitidas[0];

  const main = h('main');
  app.replaceChildren(
    h('header', { class: 'barra' },
      h('strong', {}, 'PrestaLab'),
      h('nav', {}, permitidas.map(([n, r]) => h('a', { href: `#/${n}`, 'aria-current': n === nombre && 'page' }, r.titulo))),
      h('span', {}, usuario.nombre),
      h('button', { onclick: () => { sesion.cerrar(); location.hash = ''; pintar(); } }, 'Salir')),
    main);
  try {
    await ruta.vista(main, usuario);
  } catch (e) {
    avisar(e.message);
  }
}

addEventListener('hashchange', pintar);
pintar();
