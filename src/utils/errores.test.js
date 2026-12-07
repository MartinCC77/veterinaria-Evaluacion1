import { describe, it, expect } from 'vitest'
import { obtenerMensajeError } from './errores'

describe('obtenerMensajeError', () => {
  it('usa el mensaje que envía la API', () => {
    const error = { response: { status: 409, data: { mensaje: 'Ese horario ya está ocupado' } } }
    expect(obtenerMensajeError(error)).toBe('Ese horario ya está ocupado')
  })

  it('explica un 403 sin mensaje', () => {
    expect(obtenerMensajeError({ response: { status: 403, data: {} } })).toBe('No tienes permiso para realizar esta acción.')
  })

  it('explica un 401 sin mensaje', () => {
    expect(obtenerMensajeError({ response: { status: 401, data: null } })).toBe('Tu sesión venció. Vuelve a iniciar sesión.')
  })

  it('informa el código si la API responde con otro error', () => {
    expect(obtenerMensajeError({ response: { status: 500, data: {} } })).toBe('La API respondió con un error 500.')
  })

  it('distingue el tiempo de espera agotado', () => {
    expect(obtenerMensajeError({ code: 'ECONNABORTED' })).toBe('La API tardó demasiado en responder. Intenta de nuevo.')
  })

  it('avisa cuando no hubo respuesta de la API', () => {
    expect(obtenerMensajeError({ message: 'Network Error' })).toBe('No fue posible contactar la API. Revisa tu conexión.')
  })
})
