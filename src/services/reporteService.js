import { api } from './api'

// Reportes e ítems críticos: solo el personal de la clínica (la API responde 403 a los dueños).
// Si "desde" y "hasta" no se envían, la API usa los últimos 30 días.

// Cifras de un período (máximo un año): citas, servicios, atenciones, pacientes nuevos y vacunas
export async function obtenerResumen(desde, hasta) {
  const respuesta = await api.get('/reportes/resumen', { params: { desde, hasta } })
  return respuesta.data
}

// Servicios con citas pendientes de revisar y próximos días con pocas horas libres
export async function obtenerCriticos(dias, umbral) {
  const respuesta = await api.get('/reportes/criticos', { params: { dias, umbral } })
  return respuesta.data
}
