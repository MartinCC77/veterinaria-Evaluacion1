import { api } from './api'

// Las horas de atención de una fecha (AAAA-MM-DD) y cuáles siguen libres. Es una consulta pública
export async function consultarDisponibilidad(fecha) {
  const respuesta = await api.get('/disponibilidad', { params: { fecha } })
  return respuesta.data
}
