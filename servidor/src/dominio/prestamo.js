import { conflicto, invalido } from './errores.js';

export const MAX_ACTIVOS = 3;
export const MAX_DIAS = 7;

const DIA = 24 * 60 * 60 * 1000;
const TOLERANCIA = 5 * 60 * 1000;

const transiciones = {
  solicitado: ['entregado', 'cancelado', 'caducado'],
  entregado: ['devuelto'],
  devuelto: [],
  cancelado: [],
  caducado: [],
};

export function crearPeriodo(desde, hasta, ahora) {
  const ini = new Date(desde);
  const fin = new Date(hasta);
  if (isNaN(ini) || isNaN(fin)) throw invalido('Las fechas del préstamo no son válidas');
  if (fin <= ini) throw invalido('La devolución debe ser posterior al retiro');
  if (ini < ahora - TOLERANCIA) throw invalido('El retiro no puede quedar en el pasado');
  if (fin - ini > MAX_DIAS * DIA) throw invalido(`Un préstamo no puede pasar de ${MAX_DIAS} días`);
  return { desde: ini.toISOString(), hasta: fin.toISOString() };
}

export function seCruzan(a, b) {
  return a.desde < b.hasta && b.desde < a.hasta;
}

export function estaVencido(prestamo, ahora) {
  return prestamo.estado === 'entregado' && new Date(prestamo.hasta) < ahora;
}

export function cambiarEstado(prestamo, nuevo) {
  if (!transiciones[prestamo.estado].includes(nuevo)) {
    throw conflicto(`Un préstamo ${prestamo.estado} no puede pasar a ${nuevo}`);
  }
  return { ...prestamo, estado: nuevo };
}

export function validarCupo(activos, ahora) {
  if (activos.some((p) => estaVencido(p, ahora))) {
    throw conflicto('Tienes un equipo vencido, devuélvelo antes de pedir otro');
  }
  if (activos.length >= MAX_ACTIVOS) {
    throw conflicto(`Ya tienes ${MAX_ACTIVOS} préstamos activos`);
  }
}
