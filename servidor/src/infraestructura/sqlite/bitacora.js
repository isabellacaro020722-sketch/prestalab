const SUCESOS = [
  'prestamo.solicitado', 'prestamo.entregado', 'prestamo.devuelto', 'prestamo.devuelto_con_dano',
  'prestamo.cancelado', 'equipo.registrado', 'equipo.editado', 'equipo.disponible',
  'equipo.mantenimiento', 'equipo.baja', 'usuario.registrado', 'usuario.activado', 'usuario.desactivado',
];

export function conectarBitacora(bd, sucesos, reloj) {
  const anotar = bd.prepare('INSERT INTO bitacora (fecha, usuario_id, suceso, detalle) VALUES (?, ?, ?, ?)');
  for (const suceso of SUCESOS) {
    sucesos.on(suceso, ({ prestamo, equipo, usuario, actor }) => {
      const detalle = prestamo ? `${prestamo.placa} / ${prestamo.codigo}` : equipo?.placa ?? usuario?.codigo;
      anotar.run(reloj().toISOString(), actor.id, suceso, detalle);
    });
  }
}
