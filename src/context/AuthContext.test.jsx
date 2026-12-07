import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

vi.mock('../services/authService', () => ({ login: vi.fn(), registro: vi.fn() }))
vi.mock('../services/usuarioService', () => ({ actualizarUsuario: vi.fn() }))

import * as authService from '../services/authService'
import * as usuarioService from '../services/usuarioService'
import { guardarSesion, obtenerSesion } from '../services/sesionService'
import { AuthProvider, useAuth } from './AuthContext'

const USUARIO = { id: 1, nombre: 'Juan', correo: 'juan@correo.cl', rol: 'dueno' }

function crearToken(segundos) {
  const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + segundos }))
  return `cabecera.${payload}.firma`
}

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>
const montar = () => renderHook(() => useAuth(), { wrapper })

describe('AuthContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    sessionStorage.clear()
  })

  it('sin sesión guardada no hay usuario', () => {
    const { result } = montar()
    expect(result.current.usuario).toBeNull()
  })

  it('al recargar la página recupera la sesión guardada', () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    const { result } = montar()
    expect(result.current.usuario).toEqual(USUARIO)
  })

  it('iniciarSesion guarda la sesión y deja al usuario conectado', async () => {
    const token = crearToken(3600)
    authService.login.mockResolvedValue({ token, usuario: USUARIO })
    const { result } = montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.iniciarSesion('  JUAN@correo.cl ', 'dueno123')
    })

    expect(authService.login).toHaveBeenCalledWith({ correo: 'juan@correo.cl', contrasena: 'dueno123' })
    expect(respuesta).toEqual({ ok: true, usuario: USUARIO })
    expect(result.current.usuario).toEqual(USUARIO)
    expect(obtenerSesion().token).toBe(token)
  })

  it('iniciarSesion devuelve el mensaje de la API si las credenciales son incorrectas', async () => {
    authService.login.mockRejectedValue({ response: { status: 401, data: { mensaje: 'Correo o contraseña incorrectos' } } })
    const { result } = montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.iniciarSesion('a@b.cl', 'mala')
    })

    expect(respuesta).toEqual({ ok: false, error: 'Correo o contraseña incorrectos' })
    expect(result.current.usuario).toBeNull()
  })

  it('registrar crea la cuenta e inicia sesión', async () => {
    authService.registro.mockResolvedValue({})
    authService.login.mockResolvedValue({ token: crearToken(3600), usuario: USUARIO })
    const { result } = montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.registrar({ nombre: 'Juan', correo: 'juan@correo.cl', clave: 'dueno123' })
    })

    expect(authService.registro).toHaveBeenCalledWith({ nombre: 'Juan', correo: 'juan@correo.cl', contrasena: 'dueno123' })
    expect(respuesta.ok).toBe(true)
    expect(result.current.usuario).toEqual(USUARIO)
  })

  it('registrar no inicia sesión si el registro falla (correo repetido)', async () => {
    authService.registro.mockRejectedValue({ response: { status: 409, data: { mensaje: 'El correo ya está registrado' } } })
    const { result } = montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.registrar({ nombre: 'Juan', correo: 'juan@correo.cl', clave: 'x' })
    })

    expect(respuesta).toEqual({ ok: false, error: 'El correo ya está registrado' })
    expect(authService.login).not.toHaveBeenCalled()
  })

  it('actualizarPerfil envía nombre, correo actual, teléfono y clave, y actualiza la sesión', async () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    const actualizado = { ...USUARIO, nombre: 'Juan P.', telefono: '912345678' }
    usuarioService.actualizarUsuario.mockResolvedValue(actualizado)
    const { result } = montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.actualizarPerfil({ nombre: 'Juan P.', telefono: '912345678', clave: 'nueva1234' })
    })

    expect(usuarioService.actualizarUsuario).toHaveBeenCalledWith(1, {
      nombre: 'Juan P.',
      correo: 'juan@correo.cl',
      telefono: '912345678',
      contrasena: 'nueva1234',
    })
    expect(respuesta).toEqual({ ok: true })
    expect(result.current.usuario).toEqual(actualizado)
    expect(obtenerSesion().usuario).toEqual(actualizado)
  })

  it('actualizarPerfil sin teléfono ni clave envía solo nombre y correo', async () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    usuarioService.actualizarUsuario.mockResolvedValue(USUARIO)
    const { result } = montar()

    await act(async () => {
      await result.current.actualizarPerfil({ nombre: 'Juan' })
    })

    expect(usuarioService.actualizarUsuario).toHaveBeenCalledWith(1, { nombre: 'Juan', correo: 'juan@correo.cl' })
  })

  it('actualizarPerfil devuelve el error de la API', async () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    usuarioService.actualizarUsuario.mockRejectedValue({ response: { status: 400, data: { mensaje: 'Teléfono inválido' } } })
    const { result } = montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.actualizarPerfil({ nombre: 'Juan', telefono: 'abc' })
    })

    expect(respuesta).toEqual({ ok: false, error: 'Teléfono inválido' })
  })

  it('cerrarSesion borra la sesión', () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    const { result } = montar()

    act(() => result.current.cerrarSesion())

    expect(result.current.usuario).toBeNull()
    expect(obtenerSesion()).toBeNull()
  })

  it('cuando Axios avisa que la sesión expiró, deja al usuario desconectado', () => {
    guardarSesion({ token: crearToken(3600), usuario: USUARIO })
    const { result } = montar()
    expect(result.current.usuario).not.toBeNull()

    act(() => {
      window.dispatchEvent(new Event('sesion-expirada'))
    })

    expect(result.current.usuario).toBeNull()
  })

  it('usar useAuth fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useAuth())).toThrow('useAuth debe usarse dentro de un AuthProvider')
    silencio.mockRestore()
  })
})
