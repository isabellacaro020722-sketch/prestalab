import { randomBytes } from 'node:crypto';
import { networkInterfaces } from 'node:os';
import { fileURLToPath } from 'node:url';
import { componer } from './composicion.js';

const ruta = (r) => fileURLToPath(new URL(r, import.meta.url));
const puerto = Number(process.env.PUERTO ?? 3000);

const app = componer({
  rutaBase: process.env.BASE_DATOS ?? ruta('../datos/prestalab.db'),
  secreto: process.env.SECRETO ?? randomBytes(32).toString('hex'),
  carpetaWeb: ruta('../../web'),
});

app.listen(puerto, () => {
  console.log(`PrestaLab en http://localhost:${puerto}`);
  for (const red of Object.values(networkInterfaces()).flat()) {
    if (red.family === 'IPv4' && !red.internal) console.log(`Desde otros equipos: http://${red.address}:${puerto}`);
  }
});
