import { api } from './api'

// Una función por operación clínica de la API. Registrar es solo del veterinario y el administrador;
// el historial lo ve el dueño de la mascota o el personal clínico; los avisos, cada dueño los suyos

export async function registrarAtencion(dto) {
  const respuesta = await api.post('/atenciones', dto)
  return respuesta.data
}

export async function registrarVacuna(dto) {
  const respuesta = await api.post('/vacunas', dto)
  return respuesta.data
}

// Devuelve { mascota, atenciones, vacunas }
export async function obtenerHistorial(mascotaId) {
  const respuesta = await api.get(`/mascotas/${mascotaId}/historial`)
  return respuesta.data
}

// Vacunas que vencen dentro de "dias" días (y las ya vencidas)
export async function listarAvisos(dias = 30) {
  const respuesta = await api.get('/vacunas/por-vencer', { params: { dias } })
  return respuesta.data
}
