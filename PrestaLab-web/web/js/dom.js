export function h(etiqueta, props = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [clave, valor] of Object.entries(props)) {
    if (valor === undefined || valor === false) continue;
    if (clave.startsWith('on')) nodo.addEventListener(clave.slice(2), valor);
    else if (clave === 'value') nodo.value = valor;
    else nodo.setAttribute(clave, valor === true ? '' : valor);
  }
  nodo.append(...hijos.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return nodo;
}

let espera;
export function avisar(mensaje) {
  const caja = document.getElementById('aviso');
  caja.textContent = mensaje;
  caja.classList.add('visible');
  clearTimeout(espera);
  espera = setTimeout(() => caja.classList.remove('visible'), 3500);
}

export async function intentar(accion, exito) {
  try {
    const r = await accion();
    if (exito) avisar(exito);
    return r;
  } catch (e) {
    avisar(e.message);
  }
}

export function tabla(columnas, filas, vacio) {
  if (!filas.length) return h('div', { class: 'tabla vacio' }, vacio);
  return h('div', { class: 'tabla' },
    h('table', {},
      h('thead', {}, h('tr', {}, columnas.map((c) => h('th', {}, c)))),
      h('tbody', {}, filas)));
}

export function dialogo(titulo, contenido, textoBoton, alEnviar) {
  const error = h('p', { class: 'error', role: 'alert' });
  const caja = h('dialog', { onclose: () => caja.remove() },
    h('form', {
      onsubmit: async (e) => {
        e.preventDefault();
        try {
          await alEnviar(Object.fromEntries(new FormData(e.target)));
          caja.close();
        } catch (fallo) {
          error.textContent = fallo.message;
        }
      },
    },
    h('h2', {}, titulo), contenido, error,
    h('div', { class: 'pie' },
      h('button', { type: 'button', onclick: () => caja.close() }, 'Cerrar'),
      h('button', { class: 'principal' }, textoBoton))));
  document.body.append(caja);
  caja.showModal();
}

export const campo = (texto, name, props = {}) => h('label', {}, texto, h('input', { name, required: true, ...props }));

const formato = new Intl.DateTimeFormat('es-CO', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' });
export const fecha = (iso) => (iso ? formato.format(new Date(iso)) : '');

export function paraInput(d) {
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}
