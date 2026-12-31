import { conflicto, invalido } from './errores.js';

export const ESTADOS = ['disponible', 'mantenimiento', 'baja'];

export function validarEquipo(datos) {
  const equipo = {};
  for (const campo of ['placa', 'nombre', 'categoria', 'ubicacion']) {
    const valor = String(datos[campo] ?? '').trim();
    if (!valor) throw invalido(`Falta el campo ${campo}`);
    equipo[campo] = valor;
  }
  equipo.placa = equipo.placa.toUpperCase();
  return equipo;
}

export function validarEstado(estado) {
  if (!ESTADOS.includes(estado)) throw invalido('Estado de equipo desconocido');
  return estado;
}

export function exigirPrestable(equipo) {
  if (equipo.estado !== 'disponible') {
    throw conflicto(`El equipo ${equipo.placa} está en ${equipo.estado}`);
  }
}
