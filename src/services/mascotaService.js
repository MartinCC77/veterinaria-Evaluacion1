import { api } from './api'

// Una función por operación de la API. El dueño ve y gestiona las suyas; el personal ve todas

export async function listarMascotas() {
  const respuesta = await api.get('/mascotas')
  return respuesta.data
}

export async function crearMascota(dto) {
  const respuesta = await api.post('/mascotas', dto)
  return respuesta.data
}

export async function actualizarMascota(id, dto) {
  const respuesta = await api.put(`/mascotas/${id}`, dto)
  return respuesta.data
}

// La API responde 204 sin cuerpo, o 409 si la mascota ya tiene citas
export async function eliminarMascota(id) {
  await api.delete(`/mascotas/${id}`)
}
