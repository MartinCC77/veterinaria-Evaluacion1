import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import { api } from './api'
import { guardarSesion, obtenerSesion } from './sesionService'

const USUARIO = { id: 1, nombre: 'Juan', correo: 'juan@correo.cl', rol: 'dueno' }

// Un token falso: el frontend solo lee el vencimiento ("exp", en segundos)
function crearToken(segundos) {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + segundos }))
  return `cabecera.${payload}.firma`
}

// Adaptador falso: en lugar de salir a la red, devuelve lo que se le indique y guarda la solicitud
let ultimaSolicitud
function responderOk() {
  api.defaults.adapter = (config) => {
    ultimaSolicitud = config
    return Promise.resolve({ data: { ok: true }, status: 200, statusText: 'OK', headers: {}, config })
  }
}
function responderError(status) {
  api.defaults.adapter = (config) => {
    ultimaSolicitud = config
    return Promise.reject(Object.assign(new Error(`HTTP ${status}`), { config, response: { status, data: {} } }))
  }
}
const encabezado = () => String(ultimaSolicitud.headers.Authorization)

describe('api (interceptores de Axios)', () => {
  beforeEach(() => {
    sessionStorage.clear()
    ultimaSolicitud = undefined
    responderOk()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('sin sesión no envía el encabezado Authorization', async () => {
    await api.get('/servicios')
    expect(ultimaSolicitud.headers.Authorization).toBeUndefined()
  })

  it('con sesión vigente agrega el token como Bearer', async () => {
    const token = crearToken(3600)
    guardarSesion({ token, usuario: USUARIO })

    await api.get('/mascotas')

    expect(encabezado()).toBe(`Bearer ${token}`)
  })

  it('si al token le quedan menos de 10 minutos pide uno nuevo y lo usa', async () => {
    const nuevo = crearToken(7200)
    const renovar = vi.spyOn(axios, 'post').mockResolvedValue({ data: { token: nuevo, usuario: USUARIO } })
    guardarSesion({ token: crearToken(300), usuario: USUARIO })

    await api.get('/mascotas')

    expect(renovar).toHaveBeenCalledTimes(1)
    expect(renovar.mock.calls[0][0]).toContain('/auth/renovar')
    expect(encabezado()).toBe(`Bearer ${nuevo}`)
    expect(obtenerSesion().token).toBe(nuevo)
  })

  it('si la renovación falla sigue con el token actual', async () => {
    vi.spyOn(axios, 'post').mockRejectedValue(new Error('sin red'))
    const actual = crearToken(300)
    guardarSesion({ token: actual, usuario: USUARIO })

    await api.get('/mascotas')

    expect(encabezado()).toBe(`Bearer ${actual}`)
  })

  it('con un token que vence en más de 10 minutos no renueva', async () => {
    const renovar = vi.spyOn(axios, 'post')
    guardarSesion({ token: crearToken(3000), usuario: USUARIO })

    await api.get('/mascotas')

    expect(renovar).not.toHaveBeenCalled()
  })

  it('las solicitudes a /auth/ no disparan la renovación', async () => {
    const renovar = vi.spyOn(axios, 'post')
    guardarSesion({ token: crearToken(300), usuario: USUARIO })

    await api.post('/auth/login', {})

    expect(renovar).not.toHaveBeenCalled()
  })

  it('un 401 fuera del login cierra la sesión y avisa a la aplicación', async () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    const aviso = vi.fn()
    window.addEventListener('sesion-expirada', aviso)
    responderError(401)

    await expect(api.get('/mascotas')).rejects.toThrow('HTTP 401')

    expect(obtenerSesion()).toBeNull()
    expect(aviso).toHaveBeenCalledTimes(1)
    window.removeEventListener('sesion-expirada', aviso)
  })

  it('un 401 en el login (clave incorrecta) no se toma como sesión vencida', async () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    const aviso = vi.fn()
    window.addEventListener('sesion-expirada', aviso)
    responderError(401)

    await expect(api.post('/auth/login', {})).rejects.toThrow('HTTP 401')

    expect(obtenerSesion()).not.toBeNull()
    expect(aviso).not.toHaveBeenCalled()
    window.removeEventListener('sesion-expirada', aviso)
  })

  it('otros errores (por ejemplo 403 o 500) no cierran la sesión', async () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    responderError(403)

    await expect(api.get('/usuarios')).rejects.toThrow('HTTP 403')

    expect(obtenerSesion()).not.toBeNull()
  })
})
