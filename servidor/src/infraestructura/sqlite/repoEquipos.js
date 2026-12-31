export function repoEquipos(bd) {
  const una = bd.prepare('SELECT * FROM equipos WHERE id = ?');
  const conPlaca = bd.prepare('SELECT * FROM equipos WHERE placa = ?');

  return {
    porId: (id) => una.get(id),
    porPlaca: (placa) => conPlaca.get(placa),

    listar({ texto, categoria, estado } = {}) {
      const filtros = [];
      const valores = [];
      if (texto) {
        filtros.push('(e.nombre LIKE ? OR e.placa LIKE ?)');
        valores.push(`%${texto}%`, `%${texto}%`);
      }
      if (categoria) {
        filtros.push('e.categoria = ?');
        valores.push(categoria);
      }
      if (estado) {
        filtros.push('e.estado = ?');
        valores.push(estado);
      }
      const donde = filtros.length ? `WHERE ${filtros.join(' AND ')}` : '';
      return bd
        .prepare(
          `SELECT e.*, EXISTS (
             SELECT 1 FROM prestamos p WHERE p.equipo_id = e.id AND p.estado = 'entregado'
           ) AS prestado
           FROM equipos e ${donde} ORDER BY e.nombre, e.placa`,
        )
        .all(...valores)
        .map((e) => ({ ...e, prestado: Boolean(e.prestado) }));
    },

    categorias: () =>
      bd.prepare('SELECT DISTINCT categoria FROM equipos ORDER BY categoria').all().map((f) => f.categoria),

    crear({ placa, nombre, categoria, ubicacion }) {
      const r = bd
        .prepare('INSERT INTO equipos (placa, nombre, categoria, ubicacion) VALUES (?, ?, ?, ?)')
        .run(placa, nombre, categoria, ubicacion);
      return Number(r.lastInsertRowid);
    },

    actualizar({ id, placa, nombre, categoria, ubicacion }) {
      bd.prepare('UPDATE equipos SET placa = ?, nombre = ?, categoria = ?, ubicacion = ? WHERE id = ?')
        .run(placa, nombre, categoria, ubicacion, id);
    },

    cambiarEstado(id, estado) {
      bd.prepare('UPDATE equipos SET estado = ? WHERE id = ?').run(estado, id);
    },
  };
}
