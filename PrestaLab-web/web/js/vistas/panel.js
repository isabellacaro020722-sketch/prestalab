import { api } from '../api.js';
import { fecha, h, tabla } from '../dom.js';

const NOMBRES = {
  'prestamo.solicitado': 'Solicitud', 'prestamo.entregado': 'Entrega', 'prestamo.devuelto': 'Devolución',
  'prestamo.devuelto_con_dano': 'Devolución con daño', 'prestamo.cancelado': 'Cancelación',
  'equipo.registrado': 'Equipo nuevo', 'equipo.editado': 'Equipo editado', 'equipo.disponible': 'Equipo habilitado',
  'equipo.mantenimiento': 'A mantenimiento', 'equipo.baja': 'Equipo dado de baja',
  'usuario.registrado': 'Usuario nuevo', 'usuario.activado': 'Usuario activado', 'usuario.desactivado': 'Usuario desactivado',
};

const cifra = (n, texto, clase = '') => h('div', { class: clase }, h('b', {}, String(n)), texto);

export async function vistaPanel(raiz, usuario) {
  const [r, prestados, bitacora] = await Promise.all([
    api.resumen(),
    api.prestamos({ estado: 'entregado' }),
    usuario.rol === 'coordinador' ? api.bitacora() : [],
  ]);
  const vencidos = prestados.filter((p) => p.vencido);

  raiz.append(
    h('div', { class: 'cabeza' }, h('h1', {}, 'Panel')),
    h('div', { class: 'cifras' },
      cifra(r.equipos, 'equipos en inventario'),
      cifra(r.porEntregar, 'por entregar'),
      cifra(r.entregados, 'en préstamo'),
      cifra(r.vencidos, 'vencidos', r.vencidos ? 'alerta' : ''),
      cifra(r.enMantenimiento, 'en mantenimiento')),
    h('div', { class: 'columnas' },
      h('section', {},
        h('h2', {}, 'Préstamos vencidos'),
        tabla(['Equipo', 'Estudiante', 'Debía volver'],
          vencidos.map((p) => h('tr', {},
            h('td', {}, p.equipo, h('small', {}, p.placa)),
            h('td', {}, p.usuario, h('small', {}, p.codigo)),
            h('td', {}, fecha(p.hasta)))),
          'No hay préstamos vencidos')),
      h('section', {},
        h('h2', {}, 'Equipos más prestados'),
        tabla(['Equipo', 'Veces'],
          r.masPrestados.map((e) => h('tr', {}, h('td', {}, e.nombre, h('small', {}, e.placa)), h('td', {}, String(e.veces)))),
          'Todavía no hay préstamos'))));

  if (usuario.rol === 'coordinador') {
    raiz.append(h('h2', { style: 'margin-top:1.6rem' }, 'Últimos movimientos'),
      tabla(['Fecha', 'Movimiento', 'Detalle', 'Hecho por'],
        bitacora.slice(0, 12).map((b) => h('tr', {},
          h('td', {}, fecha(b.fecha)), h('td', {}, NOMBRES[b.suceso] ?? b.suceso),
          h('td', {}, b.detalle), h('td', {}, b.usuario))),
        'Aún no se registran movimientos'));
  }
}
