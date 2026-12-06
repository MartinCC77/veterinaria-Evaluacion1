import { api } from './api'

// Dueños (clientes) registrados: el personal los necesita para crear la ficha de una mascota
export async function listarDuenos() {
  const respuesta = await api.get('/usuarios/duenos')
  return respuesta.data
}
