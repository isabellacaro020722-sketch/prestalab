import { EventEmitter } from 'node:events';
import { abrirBase } from './infraestructura/sqlite/conexion.js';
import { repoEquipos } from './infraestructura/sqlite/repoEquipos.js';
import { repoPrestamos } from './infraestructura/sqlite/repoPrestamos.js';
import { repoUsuarios } from './infraestructura/sqlite/repoUsuarios.js';
import { consultaReportes } from './infraestructura/sqlite/consultaReportes.js';
import { conectarBitacora } from './infraestructura/sqlite/bitacora.js';
import { claves } from './infraestructura/seguridad/claves.js';
import { crearTokens } from './infraestructura/seguridad/tokens.js';
import { crearApp } from './infraestructura/http/app.js';
import { casosPrestamos } from './aplicacion/prestamos.js';
import { casosEquipos } from './aplicacion/equipos.js';
import { casosUsuarios } from './aplicacion/usuarios.js';

export function componer({ rutaBase, secreto, carpetaWeb, reloj = () => new Date() }) {
  const bd = abrirBase(rutaBase);
  const sucesos = new EventEmitter();
  conectarBitacora(bd, sucesos, reloj);

  const puertos = {
    equipos: repoEquipos(bd),
    prestamos: repoPrestamos(bd),
    usuarios: repoUsuarios(bd),
    tokens: crearTokens(secreto),
    claves,
    sucesos,
    reloj,
  };

  return crearApp({
    prestamos: casosPrestamos(puertos),
    equipos: casosEquipos(puertos),
    usuarios: casosUsuarios(puertos),
    reportes: consultaReportes(bd),
    reloj,
    carpetaWeb,
  });
}
