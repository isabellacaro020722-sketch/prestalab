import { cambiarEstado, crearPeriodo, estaVencido, seCruzan, validarCupo } from '../dominio/prestamo.js';
import { exigirPrestable } from '../dominio/equipo.js';
import { conflicto, noExiste, prohibido } from '../dominio/errores.js';

export function casosPrestamos({ prestamos, equipos, usuarios, reloj, sucesos }) {
  const conVencimiento = (p) => ({ ...p, vencido: estaVencido(p, reloj()) });

  function buscar(id) {
    const prestamo = prestamos.porId(id);
    if (!prestamo) throw noExiste('Ese préstamo no existe');
    return prestamo;
  }

  function guardar(prestamo, suceso, actor) {
    prestamos.actualizar(prestamo);
    sucesos.emit(suceso, { prestamo, actor });
    return conVencimiento(prestamos.porId(prestamo.id));
  }

  return {
    listar(actor, { estado, texto } = {}) {
      prestamos.caducar(reloj().toISOString());
      const usuarioId = actor.rol === 'estudiante' ? actor.id : undefined;
      return prestamos.listar({ usuarioId, estado, texto }).map(conVencimiento);
    },

    agenda(equipoId) {
      return prestamos.vigentesDeEquipo(equipoId).map(({ desde, hasta, estado }) => ({ desde, hasta, estado }));
    },

    solicitar(actor, { equipoId, desde, hasta, codigoUsuario }) {
      const ahora = reloj();
      prestamos.caducar(ahora.toISOString());

      let titular = actor;
      if (codigoUsuario && actor.rol !== 'estudiante') {
        titular = usuarios.porCodigo(codigoUsuario);
        if (!titular || !titular.activo) throw noExiste('No hay un usuario activo con ese código');
      }

      const equipo = equipos.porId(equipoId);
      if (!equipo) throw noExiste('Ese equipo no existe');
      exigirPrestable(equipo);

      const periodo = crearPeriodo(desde, hasta, ahora);
      validarCupo(prestamos.activosDe(titular.id), ahora);
      if (prestamos.vigentesDeEquipo(equipo.id).some((p) => seCruzan(p, periodo))) {
        throw conflicto('El equipo ya está reservado en ese horario');
      }

      const id = prestamos.crear({
        equipoId: equipo.id,
        usuarioId: titular.id,
        ...periodo,
        solicitadoEn: ahora.toISOString(),
      });
      const prestamo = prestamos.porId(id);
      sucesos.emit('prestamo.solicitado', { prestamo, actor });
      return conVencimiento(prestamo);
    },

    entregar(actor, id) {
      const prestamo = cambiarEstado(buscar(id), 'entregado');
      exigirPrestable(equipos.porId(prestamo.equipoId));
      if (prestamos.vigentesDeEquipo(prestamo.equipoId).some((p) => p.estado === 'entregado')) {
        throw conflicto('El equipo todavía no ha sido devuelto por la persona anterior');
      }
      prestamo.entregadoEn = reloj().toISOString();
      return guardar(prestamo, 'prestamo.entregado', actor);
    },

    devolver(actor, id, { observacion = '', conDano = false } = {}) {
      const prestamo = cambiarEstado(buscar(id), 'devuelto');
      prestamo.devueltoEn = reloj().toISOString();
      prestamo.observacion = String(observacion).trim() || null;
      if (conDano) equipos.cambiarEstado(prestamo.equipoId, 'mantenimiento');
      return guardar(prestamo, conDano ? 'prestamo.devuelto_con_dano' : 'prestamo.devuelto', actor);
    },

    cancelar(actor, id) {
      const actual = buscar(id);
      if (actor.rol === 'estudiante' && actual.usuarioId !== actor.id) {
        throw prohibido('Solo puedes cancelar tus propias solicitudes');
      }
      return guardar(cambiarEstado(actual, 'cancelado'), 'prestamo.cancelado', actor);
    },
  };
}
