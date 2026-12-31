const normal = (u) => u && { ...u, activo: Boolean(u.activo) };

export function repoUsuarios(bd) {
  return {
    porId: (id) => normal(bd.prepare('SELECT * FROM usuarios WHERE id = ?').get(id)),
    porCodigo: (codigo) => normal(bd.prepare('SELECT * FROM usuarios WHERE codigo = ?').get(codigo)),
    existe: (codigo, correo) =>
      Boolean(bd.prepare('SELECT 1 FROM usuarios WHERE codigo = ? OR correo = ?').get(codigo, correo)),
    listar: () => bd.prepare('SELECT * FROM usuarios ORDER BY nombre').all().map(normal),
    crear({ codigo, nombre, correo, clave, rol }) {
      const r = bd
        .prepare('INSERT INTO usuarios (codigo, nombre, correo, clave, rol) VALUES (?, ?, ?, ?, ?)')
        .run(codigo, nombre, correo, clave, rol);
      return Number(r.lastInsertRowid);
    },
    activar(id, activo) {
      bd.prepare('UPDATE usuarios SET activo = ? WHERE id = ?').run(activo ? 1 : 0, id);
    },
  };
}
