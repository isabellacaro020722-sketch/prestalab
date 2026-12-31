import { api } from '../api.js';
import { avisar, campo, dialogo, fecha, h, intentar, paraInput, tabla } from '../dom.js';

function estadoDe(e) {
  if (e.estado === 'mantenimiento') return ['alerta', 'En mantenimiento'];
  if (e.estado === 'baja') return ['neutro', 'De baja'];
  return e.prestado ? ['espera', 'Prestado'] : ['bien', 'Disponible'];
}

export async function vistaEquipos(raiz, usuario) {
  const coordina = usuario.rol === 'coordinador';
  const personal = usuario.rol !== 'estudiante';
  const lista = h('div');
  const filtros = {};

  async function cargar() {
    const equipos = await intentar(() => api.equipos(filtros));
    if (equipos) lista.replaceChildren(tabla(['Placa', 'Equipo', 'Ubicación', 'Estado', ''], equipos.map(fila), 'Ningún equipo coincide con la búsqueda'));
  }

  function fila(e) {
    const [clase, texto] = estadoDe(e);
    const mover = (estado, exito) => () => intentar(() => api.estadoEquipo(e.id, estado), exito).then(cargar);
    return h('tr', {},
      h('td', {}, e.placa),
      h('td', {}, e.nombre, h('small', {}, e.categoria)),
      h('td', {}, e.ubicacion),
      h('td', {}, h('span', { class: `estado ${clase}` }, texto)),
      h('td', { class: 'acciones' },
        e.estado === 'disponible' && h('button', { onclick: () => reservar(e) }, 'Reservar'),
        coordina && h('button', { onclick: () => editar(e) }, 'Editar'),
        personal && e.estado === 'disponible' && h('button', { onclick: mover('mantenimiento', 'Equipo en mantenimiento') }, 'Mantenimiento'),
        personal && e.estado !== 'disponible' && h('button', { onclick: mover('disponible', 'Equipo habilitado') }, 'Habilitar'),
        coordina && e.estado === 'mantenimiento' && h('button', { class: 'peligro', onclick: mover('baja', 'Equipo dado de baja') }, 'Dar de baja')));
  }

  async function reservar(e) {
    const ocupado = await intentar(() => api.agenda(e.id));
    if (!ocupado) return;
    const ahora = new Date();
    const manana = new Date(ahora.getTime() + 24 * 3600 * 1000);
    dialogo(`Reservar ${e.nombre}`, [
      ocupado.length > 0 && h('p', {}, 'Horarios ya ocupados:'),
      ocupado.length > 0 && h('ul', {}, ocupado.map((o) => h('li', {}, `${fecha(o.desde)} a ${fecha(o.hasta)}`))),
      personal && campo('Código del estudiante', 'codigoUsuario'),
      campo('Retiro', 'desde', { type: 'datetime-local', value: paraInput(ahora) }),
      campo('Devolución', 'hasta', { type: 'datetime-local', value: paraInput(manana) }),
    ], 'Reservar', async ({ desde, hasta, codigoUsuario }) => {
      await api.solicitar({
        equipoId: e.id, codigoUsuario,
        desde: new Date(desde).toISOString(), hasta: new Date(hasta).toISOString(),
      });
      avisar('Reserva registrada');
      cargar();
    });
  }

  function editar(e = {}) {
    dialogo(e.id ? `Editar ${e.placa}` : 'Nuevo equipo', [
      campo('Placa de inventario', 'placa', { value: e.placa ?? '' }),
      campo('Nombre', 'nombre', { value: e.nombre ?? '' }),
      campo('Categoría', 'categoria', { value: e.categoria ?? '', list: 'categorias' }),
      h('datalist', { id: 'categorias' }, categorias.map((c) => h('option', { value: c }))),
      campo('Ubicación', 'ubicacion', { value: e.ubicacion ?? '' }),
    ], 'Guardar', async (datos) => {
      await api.guardarEquipo({ id: e.id, ...datos });
      avisar('Equipo guardado');
      cargar();
    });
  }

  const categorias = await api.categorias();
  const filtrar = (clave) => (ev) => {
    filtros[clave] = ev.target.value;
    cargar();
  };

  raiz.append(
    h('div', { class: 'cabeza' }, h('h1', {}, 'Equipos'),
      coordina && h('button', { class: 'principal', onclick: () => editar() }, 'Nuevo equipo')),
    h('div', { class: 'filtros' },
      h('input', { type: 'search', placeholder: 'Buscar por nombre o placa', 'aria-label': 'Buscar', oninput: filtrar('texto') }),
      h('select', { 'aria-label': 'Categoría', onchange: filtrar('categoria') },
        h('option', { value: '' }, 'Todas las categorías'), categorias.map((c) => h('option', { value: c }, c)))),
    lista);
  await cargar();
}
