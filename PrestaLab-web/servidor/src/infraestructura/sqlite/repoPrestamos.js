const SELECT = `
  SELECT p.id, p.equipo_id AS equipoId, p.usuario_id AS usuarioId, p.desde, p.hasta, p.estado,
         p.solicitado_en AS solicitadoEn, p.entregado_en AS entregadoEn, p.devuelto_en AS devueltoEn,
         p.observacion, e.placa, e.nombre AS equipo, e.ubicacion, u.codigo, u.nombre AS usuario
  FROM prestamos p
  JOIN equipos e ON e.id = p.equipo_id
  JOIN usuarios u ON u.id = p.usuario_id`;

const VIGENTE = "p.estado IN ('solicitado', 'entregado')";

export function repoPrestamos(bd) {
  return {
    porId: (id) => bd.prepare(`${SELECT} WHERE p.id = ?`).get(id),

    listar({ usuarioId, estado, texto } = {}) {
      const filtros = ['1 = 1'];
      const valores = [];
      if (usuarioId) {
        filtros.push('p.usuario_id = ?');
        valores.push(usuarioId);
      }
      if (estado) {
        filtros.push('p.estado = ?');
        valores.push(estado);
      }
      if (texto) {
        filtros.push('(e.placa LIKE ? OR e.nombre LIKE ? OR u.codigo LIKE ? OR u.nombre LIKE ?)');
        valores.push(...Array(4).fill(`%${texto}%`));
      }
      return bd.prepare(`${SELECT} WHERE ${filtros.join(' AND ')} ORDER BY p.desde DESC, p.id DESC`).all(...valores);
    },

    activosDe: (usuarioId) => bd.prepare(`${SELECT} WHERE p.usuario_id = ? AND ${VIGENTE}`).all(usuarioId),
    vigentesDeEquipo: (equipoId) =>
      bd.prepare(`${SELECT} WHERE p.equipo_id = ? AND ${VIGENTE} ORDER BY p.desde`).all(equipoId),

    crear({ equipoId, usuarioId, desde, hasta, solicitadoEn }) {
      const r = bd
        .prepare('INSERT INTO prestamos (equipo_id, usuario_id, desde, hasta, solicitado_en) VALUES (?, ?, ?, ?, ?)')
        .run(equipoId, usuarioId, desde, hasta, solicitadoEn);
      return Number(r.lastInsertRowid);
    },

    actualizar({ id, estado, entregadoEn, devueltoEn, observacion }) {
      bd.prepare('UPDATE prestamos SET estado = ?, entregado_en = ?, devuelto_en = ?, observacion = ? WHERE id = ?')
        .run(estado, entregadoEn ?? null, devueltoEn ?? null, observacion ?? null, id);
    },

    caducar(ahora) {
      bd.prepare("UPDATE prestamos SET estado = 'caducado' WHERE estado = 'solicitado' AND hasta < ?").run(ahora);
    },
  };
}
