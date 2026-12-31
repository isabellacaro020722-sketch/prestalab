export function consultaReportes(bd) {
  const cuenta = (sql, ...v) => bd.prepare(sql).get(...v).n;

  return {
    resumen(ahora) {
      return {
        equipos: cuenta("SELECT count(*) AS n FROM equipos WHERE estado <> 'baja'"),
        enMantenimiento: cuenta("SELECT count(*) AS n FROM equipos WHERE estado = 'mantenimiento'"),
        porEntregar: cuenta("SELECT count(*) AS n FROM prestamos WHERE estado = 'solicitado' AND hasta >= ?", ahora),
        entregados: cuenta("SELECT count(*) AS n FROM prestamos WHERE estado = 'entregado'"),
        vencidos: cuenta("SELECT count(*) AS n FROM prestamos WHERE estado = 'entregado' AND hasta < ?", ahora),
        masPrestados: bd
          .prepare(
            `SELECT e.placa, e.nombre, count(*) AS veces
             FROM prestamos p JOIN equipos e ON e.id = p.equipo_id
             WHERE p.estado IN ('entregado', 'devuelto')
             GROUP BY e.id ORDER BY veces DESC, e.nombre LIMIT 5`,
          )
          .all(),
      };
    },

    bitacora: (limite = 50) =>
      bd
        .prepare(
          `SELECT b.fecha, b.suceso, b.detalle, u.nombre AS usuario
           FROM bitacora b LEFT JOIN usuarios u ON u.id = b.usuario_id
           ORDER BY b.id DESC LIMIT ?`,
        )
        .all(limite),
  };
}
