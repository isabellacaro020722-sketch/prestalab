import { api } from '../api.js';
import { avisar, dialogo, fecha, h, intentar, tabla } from '../dom.js';

const ESTADOS = {
  solicitado: ['espera', 'Por entregar'],
  entregado: ['bien', 'En préstamo'],
  devuelto: ['neutro', 'Devuelto'],
  cancelado: ['neutro', 'Cancelado'],
  caducado: ['neutro', 'No se recogió'],
};

export async function vistaPrestamos(raiz, usuario) {
  const personal = usuario.rol !== 'estudiante';
  const filtros = {};
  const lista = h('div');

  async function cargar() {
    const prestamos = await intentar(() => api.prestamos(filtros));
    if (prestamos) lista.replaceChildren(tabla(['Equipo', personal && 'Estudiante', 'Retiro', 'Devolución', 'Estado', ''].filter((c) => c !== false),
      prestamos.map(fila), 'No hay préstamos para mostrar'));
  }

  function fila(p) {
    const [clase, texto] = p.vencido ? ['alerta', 'Vencido'] : ESTADOS[p.estado];
    return h('tr', {},
      h('td', {}, p.equipo, h('small', {}, `${p.placa}, ${p.ubicacion}`)),
      personal && h('td', {}, p.usuario, h('small', {}, p.codigo)),
      h('td', {}, fecha(p.desde)),
      h('td', {}, fecha(p.hasta)),
      h('td', {}, h('span', { class: `estado ${clase}` }, texto), p.observacion && h('small', {}, p.observacion)),
      h('td', { class: 'acciones' },
        p.estado === 'solicitado' && h('button', { onclick: () => intentar(() => api.cancelar(p.id), 'Solicitud cancelada').then(cargar) }, 'Cancelar'),
        personal && p.estado === 'solicitado' && h('button', { class: 'principal', onclick: () => intentar(() => api.entregar(p.id), 'Equipo entregado').then(cargar) }, 'Entregar'),
        personal && p.estado === 'entregado' && h('button', { class: 'principal', onclick: () => recibir(p) }, 'Recibir')));
  }

  function recibir(p) {
    dialogo(`Recibir ${p.equipo}`, [
      h('label', {}, 'Observación', h('textarea', { name: 'observacion', rows: 3 })),
      h('label', { class: 'casilla' }, h('input', { type: 'checkbox', name: 'conDano' }), 'Llegó con daño, pasar a mantenimiento'),
    ], 'Recibir', async ({ observacion, conDano }) => {
      await api.devolver(p.id, { observacion, conDano: Boolean(conDano) });
      avisar('Devolución registrada');
      cargar();
    });
  }

  raiz.append(
    h('div', { class: 'cabeza' }, h('h1', {}, personal ? 'Préstamos' : 'Mis préstamos')),
    h('div', { class: 'filtros' },
      personal && h('input', { type: 'search', placeholder: 'Buscar por equipo o estudiante', 'aria-label': 'Buscar',
        oninput: (e) => { filtros.texto = e.target.value; cargar(); } }),
      h('select', { 'aria-label': 'Estado', onchange: (e) => { filtros.estado = e.target.value; cargar(); } },
        h('option', { value: '' }, 'Todos los estados'),
        Object.entries(ESTADOS).map(([v, [, t]]) => h('option', { value: v }, t)))),
    lista);
  await cargar();
}
