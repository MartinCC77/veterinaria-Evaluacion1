import { api } from './api'

// Una función por operación de la API. Ver las categorías es público; modificarlas exige ser administrador

export async function listarCategorias() {
  const respuesta = await api.get('/categorias')
  return respuesta.data
}

export async function crearCategoria(dto) {
  const respuesta = await api.post('/categorias', dto)
  return respuesta.data
}

export async function actualizarCategoria(id, dto) {
  const respuesta = await api.put(`/categorias/${id}`, dto)
  return respuesta.data
}

// La API responde 204 sin cuerpo, o 409 si la categoría tiene servicios
export async function eliminarCategoria(id) {
  await api.delete(`/categorias/${id}`)
}
