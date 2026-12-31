CREATE TABLE IF NOT EXISTS usuarios (
  id        INTEGER PRIMARY KEY,
  codigo    TEXT NOT NULL UNIQUE,
  nombre    TEXT NOT NULL,
  correo    TEXT NOT NULL UNIQUE,
  clave     TEXT NOT NULL,
  rol       TEXT NOT NULL CHECK (rol IN ('estudiante', 'laboratorista', 'coordinador')),
  activo    INTEGER NOT NULL DEFAULT 1 CHECK (activo IN (0, 1))
);

CREATE TABLE IF NOT EXISTS equipos (
  id        INTEGER PRIMARY KEY,
  placa     TEXT NOT NULL UNIQUE,
  nombre    TEXT NOT NULL,
  categoria TEXT NOT NULL,
  ubicacion TEXT NOT NULL,
  estado    TEXT NOT NULL DEFAULT 'disponible'
            CHECK (estado IN ('disponible', 'mantenimiento', 'baja'))
);

CREATE TABLE IF NOT EXISTS prestamos (
  id           INTEGER PRIMARY KEY,
  equipo_id    INTEGER NOT NULL REFERENCES equipos (id),
  usuario_id   INTEGER NOT NULL REFERENCES usuarios (id),
  desde        TEXT NOT NULL,
  hasta        TEXT NOT NULL,
  estado       TEXT NOT NULL DEFAULT 'solicitado'
               CHECK (estado IN ('solicitado', 'entregado', 'devuelto', 'cancelado', 'caducado')),
  solicitado_en TEXT NOT NULL,
  entregado_en TEXT,
  devuelto_en  TEXT,
  observacion  TEXT,
  CHECK (hasta > desde)
);

CREATE INDEX IF NOT EXISTS ix_prestamos_equipo  ON prestamos (equipo_id, estado);
CREATE INDEX IF NOT EXISTS ix_prestamos_usuario ON prestamos (usuario_id, estado);

-- un equipo no puede estar en manos de dos personas
CREATE UNIQUE INDEX IF NOT EXISTS ux_equipo_entregado
  ON prestamos (equipo_id) WHERE estado = 'entregado';

CREATE TABLE IF NOT EXISTS bitacora (
  id         INTEGER PRIMARY KEY,
  fecha      TEXT NOT NULL,
  usuario_id INTEGER REFERENCES usuarios (id),
  suceso     TEXT NOT NULL,
  detalle    TEXT
);
