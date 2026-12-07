import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

vi.mock('./AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../services/usuarioService', () => ({
  listarUsuarios: vi.fn(),
  crearUsuario: vi.fn(),
  actualizarUsuario: vi.fn(),
  eliminarUsuario: vi.fn(),
  cambiarEstadoUsuario: vi.fn(),
}))

import * as usuarioService from '../services/usuarioService'
import { useAuth } from './AuthContext'
import { UsuariosProvider, useUsuarios } from './UsuariosContext'

const wrapper = ({ children }) => <UsuariosProvider>{children}</UsuariosProvider>
const LISTA = [{ id: 1, nombre: 'Admin' }, { id: 2, nombre: 'Juan' }]

describe('UsuariosContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({ usuario: { id: 1, rol: 'administrador' } })
    usuarioService.listarUsuarios.mockResolvedValue(LISTA)
  })

  it('el administrador carga la lista de usuarios al entrar', async () => {
    const { result } = renderHook(() => useUsuarios(), { wrapper })

    await waitFor(() => expect(result.current.cargando).toBe(false))

    expect(result.current.usuarios).toEqual(LISTA)
  })

  it('los demás roles no piden la lista (la API respondería 403)', async () => {
    useAuth.mockReturnValue({ usuario: { id: 2, rol: 'recepcionista' } })
    const { result } = renderHook(() => useUsuarios(), { wrapper })

    await waitFor(() => expect(result.current.cargando).toBe(false))

    expect(usuarioService.listarUsuarios).not.toHaveBeenCalled()
    expect(result.current.usuarios).toEqual([])
  })

  it('si la API falla deja la lista vacía', async () => {
    usuarioService.listarUsuarios.mockRejectedValue(new Error('caída'))
    const { result } = renderHook(() => useUsuarios(), { wrapper })

    await waitFor(() => expect(result.current.cargando).toBe(false))

    expect(result.current.usuarios).toEqual([])
  })

  it('crear envía el DTO normalizado y recarga la lista', async () => {
    usuarioService.crearUsuario.mockResolvedValue({ id: 3 })
    const { result } = renderHook(() => useUsuarios(), { wrapper })
    await waitFor(() => expect(result.current.cargando).toBe(false))

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear({ nombre: ' Luis ', correo: 'LUIS@correo.cl', rol: 'veterinario', clave: 'vet12345' })
    })

    expect(usuarioService.crearUsuario).toHaveBeenCalledWith({
      nombre: 'Luis',
      correo: 'luis@correo.cl',
      rol: 'veterinario',
      contrasena: 'vet12345',
    })
    expect(respuesta).toEqual({ ok: true })
    expect(usuarioService.listarUsuarios).toHaveBeenCalledTimes(2)
  })

  it('crear devuelve el mensaje de la API si el correo ya existe', async () => {
    usuarioService.crearUsuario.mockRejectedValue({ response: { status: 409, data: { mensaje: 'El correo ya está registrado' } } })
    const { result } = renderHook(() => useUsuarios(), { wrapper })
    await waitFor(() => expect(result.current.cargando).toBe(false))

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear({ nombre: 'Luis', correo: 'luis@correo.cl', rol: 'dueno', clave: 'x' })
    })

    expect(respuesta).toEqual({ ok: false, error: 'El correo ya está registrado' })
  })

  it('actualizar, eliminar y cambiarEstado llaman al servicio y recargan', async () => {
    usuarioService.actualizarUsuario.mockResolvedValue({})
    usuarioService.eliminarUsuario.mockResolvedValue()
    usuarioService.cambiarEstadoUsuario.mockResolvedValue({})
    const { result } = renderHook(() => useUsuarios(), { wrapper })
    await waitFor(() => expect(result.current.cargando).toBe(false))

    await act(async () => {
      await result.current.actualizar(2, { nombre: 'Juan P.', correo: 'juan@correo.cl', rol: 'dueno' })
      await result.current.eliminar(2)
      await result.current.cambiarEstado(2, false)
    })

    expect(usuarioService.actualizarUsuario).toHaveBeenCalledWith(2, { nombre: 'Juan P.', correo: 'juan@correo.cl', rol: 'dueno' })
    expect(usuarioService.eliminarUsuario).toHaveBeenCalledWith(2)
    expect(usuarioService.cambiarEstadoUsuario).toHaveBeenCalledWith(2, false)
    expect(usuarioService.listarUsuarios).toHaveBeenCalledTimes(4)
  })

  it('devuelve el error cuando falla eliminar o cambiar el estado', async () => {
    const error = { response: { status: 409, data: { mensaje: 'No puedes desactivar tu propia cuenta' } } }
    usuarioService.eliminarUsuario.mockRejectedValue(error)
    usuarioService.cambiarEstadoUsuario.mockRejectedValue(error)
    usuarioService.actualizarUsuario.mockRejectedValue(error)
    const { result } = renderHook(() => useUsuarios(), { wrapper })
    await waitFor(() => expect(result.current.cargando).toBe(false))

    let a, b, c
    await act(async () => {
      a = await result.current.eliminar(1)
      b = await result.current.cambiarEstado(1, false)
      c = await result.current.actualizar(1, { nombre: 'x', correo: 'x@x.cl', rol: 'dueno' })
    })

    expect([a.ok, b.ok, c.ok]).toEqual([false, false, false])
    expect(b.error).toBe('No puedes desactivar tu propia cuenta')
  })

  it('usar useUsuarios fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useUsuarios())).toThrow('useUsuarios debe usarse dentro de un UsuariosProvider')
    silencio.mockRestore()
  })
})
