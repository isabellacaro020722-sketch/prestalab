export class ErrorDominio extends Error {
  constructor(tipo, mensaje) {
    super(mensaje);
    this.tipo = tipo;
  }
}

export const invalido = (m) => new ErrorDominio('invalido', m);
export const noExiste = (m) => new ErrorDominio('no_existe', m);
export const conflicto = (m) => new ErrorDominio('conflicto', m);
export const prohibido = (m) => new ErrorDominio('prohibido', m);
export const sinSesion = (m) => new ErrorDominio('sin_sesion', m);
