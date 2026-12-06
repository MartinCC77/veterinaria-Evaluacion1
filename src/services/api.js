import axios from 'axios'
import { obtenerSesion, obtenerToken, guardarSesion, cerrarSesion, segundosRestantes } from './sesionService'

const URL_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8080/api/v1'

// Renovación del token: si le quedan menos de 10 minutos y la persona sigue usando el sistema,
// se pide uno nuevo antes de que venza, así la sesión no se corta en medio del trabajo
const MARGEN_RENOVACION = 600

// Instancia única de Axios: la dirección base viene del archivo .env
export const api = axios.create({
  baseURL: URL_BASE,
  timeout: 10000,
})

let renovacion = null

async function renovarSiHaceFalta() {
  const sesion = obtenerSesion()
  if (sesion === null || segundosRestantes(sesion.token) > MARGEN_RENOVACION) {
    return
  }
  if (renovacion === null) {
    // Se usa axios directo (y no "api") para no volver a pasar por este mismo interceptor
    renovacion = axios
      .post(`${URL_BASE}/auth/renovar`, null, {
        headers: { Authorization: `Bearer ${sesion.token}` },
        timeout: 10000,
      })
      .then((respuesta) => guardarSesion({ token: respuesta.data.token, usuario: respuesta.data.usuario }))
      .catch(() => {
        // Si no se pudo renovar, se sigue con el token actual hasta que venza
      })
      .finally(() => {
        renovacion = null
      })
  }
  await renovacion
}

// Antes de cada solicitud: renueva el token si hace falta y agrega el encabezado Authorization
api.interceptors.request.use(async (config) => {
  const url = config.url ?? ''
  if (!url.includes('/auth/')) {
    await renovarSiHaceFalta()
  }
  const token = obtenerToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Después de cada respuesta: si el servidor dice 401 (token vencido o inválido),
// se limpia la sesión y se avisa a la aplicación. El login mismo puede dar 401
// por clave incorrecta, y ese caso no cuenta como sesión vencida.
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const url = error.config?.url ?? ''
    if (error.response?.status === 401 && !url.includes('/auth/')) {
      cerrarSesion()
      window.dispatchEvent(new Event('sesion-expirada'))
    }
    return Promise.reject(error)
  },
)
