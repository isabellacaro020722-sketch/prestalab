import test from 'node:test';
import assert from 'node:assert/strict';
import { cambiarEstado, crearPeriodo, seCruzan, validarCupo } from '../src/dominio/prestamo.js';
import { exigirPrestable, validarEquipo } from '../src/dominio/equipo.js';

const ahora = new Date('2026-03-02T13:00:00Z');

test('el periodo se rechaza si está al revés, en el pasado o es muy largo', () => {
  assert.throws(() => crearPeriodo('2026-03-03T10:00Z', '2026-03-03T09:00Z', ahora), /posterior/);
  assert.throws(() => crearPeriodo('2026-03-01T10:00Z', '2026-03-03T09:00Z', ahora), /pasado/);
  assert.throws(() => crearPeriodo('2026-03-03T10:00Z', '2026-03-13T10:00Z', ahora), /7 días/);
  assert.throws(() => crearPeriodo('mañana', '2026-03-13T10:00Z', ahora), /válidas/);
});

test('dos reservas seguidas no se cruzan', () => {
  const a = { desde: '2026-03-03T08:00:00.000Z', hasta: '2026-03-03T10:00:00.000Z' };
  const b = { desde: '2026-03-03T10:00:00.000Z', hasta: '2026-03-03T12:00:00.000Z' };
  assert.equal(seCruzan(a, b), false);
  assert.equal(seCruzan(a, { ...b, desde: '2026-03-03T09:59:00.000Z' }), true);
});

test('solo se devuelve lo que se entregó', () => {
  assert.throws(() => cambiarEstado({ estado: 'solicitado' }, 'devuelto'));
  assert.equal(cambiarEstado({ estado: 'entregado' }, 'devuelto').estado, 'devuelto');
});

test('un préstamo vencido bloquea nuevas solicitudes', () => {
  const vencido = { estado: 'entregado', hasta: '2026-03-01T10:00:00.000Z' };
  assert.throws(() => validarCupo([vencido], ahora), /vencido/);
  const vigente = { estado: 'entregado', hasta: '2026-03-04T10:00:00.000Z' };
  assert.throws(() => validarCupo([vigente, vigente, vigente], ahora), /3 préstamos/);
  assert.doesNotThrow(() => validarCupo([vigente], ahora));
});

test('equipo en mantenimiento no se presta', () => {
  assert.throws(() => exigirPrestable({ placa: 'A1', estado: 'mantenimiento' }));
  assert.throws(() => validarEquipo({ placa: 'x' }), /nombre/);
});
