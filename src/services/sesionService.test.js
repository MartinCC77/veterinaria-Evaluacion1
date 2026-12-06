import { describe, it, expect, beforeEach } from 'vitest'
import { guardarSesion, obtenerSesion, obtenerToken, cerrarSesion, tokenVigente, segundosRestantes } from './sesionService'

const USUARIO = { id: 1, nombre: 'Administrador', correo: 'admin@sanmarcos.cl', rol: 'administrador' }

// Un token falso: el frontend solo lee el "exp" (vencimiento en segundos); la firma la verifica el backend
function crearToken(segundos) {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + segundos }))
  return `cabecera.${payload}.firma`
}

describe('sesionService', () => {
  beforeEach(() => {
    sessionStorage.clear()
  })

  it('sin sesión guardada devuelve null', () => {
    expect(obtenerSesion()).toBeNull()
    expect(obtenerToken()).toBeNull()
  })

  it('guarda y recupera la sesión (así persiste al recargar la página)', () => {
    const token = crearToken(3600)
    guardarSesion({ token, usuario: USUARIO })
    expect(obtenerSesion()).toEqual({ token, usuario: USUARIO })
    expect(obtenerToken()).toBe(token)
  })

  it('un token vencido se descarta y se borra del almacenamiento', () => {
    guardarSesion({ token: crearToken(-60), usuario: USUARIO })
    expect(obtenerSesion()).toBeNull()
    expect(sessionStorage.getItem('sesion')).toBeNull()
  })

  it('un token con formato inválido se descarta', () => {
    guardarSesion({ token: 'esto-no-es-un-jwt', usuario: USUARIO })
    expect(obtenerSesion()).toBeNull()
  })

  it('una sesión dañada en el almacenamiento se descarta', () => {
    sessionStorage.setItem('sesion', '{no es json')
    expect(obtenerSesion()).toBeNull()
    expect(sessionStorage.getItem('sesion')).toBeNull()
  })

  it('cerrarSesion elimina la sesión', () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    cerrarSesion()
    expect(obtenerSesion()).toBeNull()
  })

  it('tokenVigente es verdadero solo si el vencimiento todavía no pasó', () => {
    expect(tokenVigente(crearToken(3600))).toBe(true)
    expect(tokenVigente(crearToken(-1))).toBe(false)
    expect(tokenVigente('basura')).toBe(false)
  })

  it('segundosRestantes indica cuánto falta para que venza (0 si ya venció o no es válido)', () => {
    const restante = segundosRestantes(crearToken(500))
    expect(restante).toBeGreaterThan(490)
    expect(restante).toBeLessThanOrEqual(500)
    expect(segundosRestantes(crearToken(-60))).toBe(0)
    expect(segundosRestantes('basura')).toBe(0)
  })
})
