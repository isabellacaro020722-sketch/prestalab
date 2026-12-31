import { validarEquipo, validarEstado } from '../dominio/equipo.js';
import { conflicto, noExiste } from '../dominio/errores.js';

export function casosEquipos({ equipos, prestamos, sucesos }) {
  function buscar(id) {
    const equipo = equipos.porId(id);
    if (!equipo) throw noExiste('Ese equipo no existe');
    return equipo;
  }

  function placaLibre(placa, id) {
    const otro = equipos.porPlaca(placa);
    if (otro && otro.id !== id) throw conflicto(`La placa ${placa} ya está registrada`);
  }

  return {
    listar: (filtro) => equipos.listar(filtro),
    categorias: () => equipos.categorias(),

    registrar(actor, datos) {
      const nuevo = validarEquipo(datos);
      placaLibre(nuevo.placa);
      const equipo = equipos.porId(equipos.crear(nuevo));
      sucesos.emit('equipo.registrado', { equipo, actor });
      return equipo;
    },

    editar(actor, id, datos) {
      const cambios = { ...buscar(id), ...validarEquipo(datos) };
      placaLibre(cambios.placa, id);
      equipos.actualizar(cambios);
      sucesos.emit('equipo.editado', { equipo: cambios, actor });
      return cambios;
    },

    cambiarEstado(actor, id, estado) {
      const equipo = buscar(id);
      validarEstado(estado);
      if (estado === 'baja' && prestamos.vigentesDeEquipo(id).length) {
        throw conflicto('El equipo tiene préstamos o reservas pendientes');
      }
      equipos.cambiarEstado(id, estado);
      sucesos.emit(`equipo.${estado}`, { equipo, actor });
      return { ...equipo, estado };
    },
  };
}
