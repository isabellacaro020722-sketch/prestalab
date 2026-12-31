import { api, sesion } from '../api.js';
import { campo, h } from '../dom.js';

export function vistaIngreso(alEntrar) {
  const error = h('p', { class: 'error', role: 'alert' });
  return h('form', {
    class: 'ingreso',
    onsubmit: async (e) => {
      e.preventDefault();
      const { codigo, clave } = Object.fromEntries(new FormData(e.target));
      try {
        sesion.guardar(await api.entrar(codigo, clave));
        alEntrar();
      } catch (fallo) {
        error.textContent = fallo.message;
      }
    },
  },
  h('h1', {}, 'PrestaLab'),
  h('p', {}, 'Préstamo de equipos de laboratorio'),
  campo('Código', 'codigo', { autocomplete: 'username', autofocus: true }),
  campo('Clave', 'clave', { type: 'password', autocomplete: 'current-password' }),
  error,
  h('button', { class: 'principal' }, 'Ingresar'));
}
