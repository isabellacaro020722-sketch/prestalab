import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const derivar = promisify(scrypt);

export const claves = {
  async cifrar(clave) {
    const sal = randomBytes(16).toString('hex');
    const hash = await derivar(clave, sal, 32);
    return `${sal}:${hash.toString('hex')}`;
  },

  async comparar(clave, guardada) {
    const [sal, hash] = guardada.split(':');
    return timingSafeEqual(await derivar(clave, sal, 32), Buffer.from(hash, 'hex'));
  },
};
