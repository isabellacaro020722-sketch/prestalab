import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { componer } from '../src/composicion.js';

let servidor, base;
const enDias = (n) => new Date(Date.now() + n * 86400000).toISOString();

before(async () => {
  servidor = componer({ rutaBase: ':memory:', secreto: 'pruebas' }).listen(0);
  await new Promise((ok) => servidor.once('listening', ok));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});
after(() => servidor.close());

async function pedir(metodo, ruta, { token, cuerpo } = {}) {
  const r = await fetch(base + ruta, {
    method: metodo,
    headers: { 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
    body: cuerpo && JSON.stringify(cuerpo),
  });
  return { codigo: r.status, datos: await r.json() };
}

async function entrar(codigo, clave) {
  return (await pedir('POST', '/sesion', { cuerpo: { codigo, clave } })).datos.token;
}

test('sin sesión no hay datos', async () => {
  assert.equal((await pedir('GET', '/equipos')).codigo, 401);
  assert.equal((await pedir('GET', '/equipos', { token: 'x.y.z' })).codigo, 401);
  const mala = await pedir('POST', '/sesion', { cuerpo: { codigo: 'lab01', clave: 'nada' } });
  assert.equal(mala.codigo, 401);
});

test('recorrido completo de un préstamo', async () => {
  const est = await entrar('20231045', 'estudiante2026');
  const lab = await entrar('lab01', 'mostrador2026');
  const cuerpo = { equipoId: 6, desde: enDias(0), hasta: enDias(2) };

  const nuevo = await pedir('POST', '/prestamos', { token: est, cuerpo });
  assert.equal(nuevo.codigo, 201);
  assert.equal(nuevo.datos.placa, 'FUE-007');

  const { id } = nuevo.datos;
  assert.equal((await pedir('POST', `/prestamos/${id}/entrega`, { token: est })).codigo, 403);
  assert.equal((await pedir('POST', `/prestamos/${id}/entrega`, { token: lab })).datos.estado, 'entregado');
  assert.equal((await pedir('POST', `/prestamos/${id}/entrega`, { token: lab })).codigo, 409);

  const fin = await pedir('POST', `/prestamos/${id}/devolucion`, { token: lab, cuerpo: { observacion: 'ok' } });
  assert.equal(fin.datos.estado, 'devuelto');
});

test('el estudiante solo ve sus préstamos y no el resto de módulos', async () => {
  const token = await entrar('20231045', 'estudiante2026');
  const { datos } = await pedir('GET', '/prestamos', { token });
  assert.ok(datos.length && datos.every((p) => p.codigo === '20231045'));
  assert.equal((await pedir('GET', '/usuarios', { token })).codigo, 403);
  assert.equal((await pedir('GET', '/reportes/resumen', { token })).codigo, 403);
});

test('el coordinador administra equipos y usuarios', async () => {
  const token = await entrar('coord01', 'coordina2026');
  const cuerpo = { placa: 'tst-1', nombre: 'Protoboard', categoria: 'Prototipado', ubicacion: 'Bodega' };
  assert.equal((await pedir('POST', '/equipos', { token, cuerpo })).datos.placa, 'TST-1');
  assert.equal((await pedir('POST', '/equipos', { token, cuerpo })).codigo, 409);

  const lista = (await pedir('GET', '/usuarios', { token })).datos;
  assert.ok(lista.every((u) => !('clave' in u)));

  const julian = lista.find((u) => u.codigo === '20211902');
  await pedir('PUT', `/usuarios/${julian.id}/activo`, { token, cuerpo: { activo: false } });
  assert.equal(await entrar('20211902', 'estudiante2026'), undefined);

  const bitacora = (await pedir('GET', '/reportes/bitacora', { token })).datos;
  assert.equal(bitacora[0].suceso, 'usuario.desactivado');
});
