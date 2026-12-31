import jwt from 'jsonwebtoken';

export function crearTokens(secreto, duracion = '8h') {
  return {
    emitir: (usuario) => jwt.sign({ rol: usuario.rol }, secreto, { subject: String(usuario.id), expiresIn: duracion }),
    leer(token) {
      try {
        return Number(jwt.verify(token, secreto, { algorithms: ['HS256'] }).sub);
      } catch {
        return null;
      }
    },
  };
}
