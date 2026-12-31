import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';

const guion = (nombre) => readFileSync(new URL(`../../../bd/${nombre}`, import.meta.url), 'utf8');

export function abrirBase(ruta, { conDatos = true } = {}) {
  if (ruta !== ':memory:') mkdirSync(dirname(ruta), { recursive: true });
  const bd = new DatabaseSync(ruta);
  bd.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  bd.exec(guion('esquema.sql'));
  const vacia = bd.prepare('SELECT count(*) AS n FROM usuarios').get().n === 0;
  if (vacia && conDatos) bd.exec(guion('datos.sql'));
  return bd;
}
