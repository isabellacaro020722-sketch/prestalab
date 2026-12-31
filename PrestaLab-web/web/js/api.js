const LLAVE = 'prestalab.sesion';

export const sesion = {
  leer: () => JSON.parse(sessionStorage.getItem(LLAVE) ?? 'null'),
  guardar: (datos) => sessionStorage.setItem(LLAVE, JSON.stringify(datos)),
  cerrar: () => sessionStorage.removeItem(LLAVE),
};

async function pedir(metodo, ruta, cuerpo) {
  const token = sesion.leer()?.token;
  let respuesta;
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: cuerpo && JSON.stringify(cuerpo),
    });
  } catch {
    throw new Error('No hay conexión con el servidor');
  }
  const datos = await respuesta.json();
  if (respuesta.status === 401 && token) {
    sesion.cerrar();
    location.reload();
  }
  if (!respuesta.ok) throw new Error(datos.error);
  return datos;
}

const consulta = (filtros = {}) => {
  const usados = Object.entries(filtros).filter(([, v]) => v);
  return usados.length ? `?${new URLSearchParams(usados)}` : '';
};

export const api = {
  entrar: (codigo, clave) => pedir('POST', '/sesion', { codigo, clave }),

  equipos: (filtros) => pedir('GET', `/equipos${consulta(filtros)}`),
  categorias: () => pedir('GET', '/equipos/categorias'),
  agenda: (id) => pedir('GET', `/equipos/${id}/agenda`),
  guardarEquipo: ({ id, ...datos }) => (id ? pedir('PUT', `/equipos/${id}`, datos) : pedir('POST', '/equipos', datos)),
  estadoEquipo: (id, estado) => pedir('PUT', `/equipos/${id}/estado`, { estado }),

  prestamos: (filtros) => pedir('GET', `/prestamos${consulta(filtros)}`),
  solicitar: (datos) => pedir('POST', '/prestamos', datos),
  entregar: (id) => pedir('POST', `/prestamos/${id}/entrega`),
  devolver: (id, datos) => pedir('POST', `/prestamos/${id}/devolucion`, datos),
  cancelar: (id) => pedir('POST', `/prestamos/${id}/cancelacion`),

  usuarios: () => pedir('GET', '/usuarios'),
  crearUsuario: (datos) => pedir('POST', '/usuarios', datos),
  activarUsuario: (id, activo) => pedir('PUT', `/usuarios/${id}/activo`, { activo }),

  resumen: () => pedir('GET', '/reportes/resumen'),
  bitacora: () => pedir('GET', '/reportes/bitacora'),
};
