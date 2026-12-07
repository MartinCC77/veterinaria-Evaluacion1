import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

import { api } from './api'
import { listarUsuarios, obtenerUsuario, crearUsuario, actualizarUsuario, eliminarUsuario, cambiarEstadoUsuario } from './usuarioService'

describe('usuarioService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lista los usuarios', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }] })
    expect(await listarUsuarios()).toEqual([{ id: 1 }])
    expect(api.get).toHaveBeenCalledWith('/usuarios')
  })

  it('obtiene un usuario por id', async () => {
    api.get.mockResolvedValue({ data: { id: 5 } })
    expect(await obtenerUsuario(5)).toEqual({ id: 5 })
    expect(api.get).toHaveBeenCalledWith('/usuarios/5')
  })

  it('crea un usuario', async () => {
    api.post.mockResolvedValue({ data: { id: 6 } })
    expect(await crearUsuario({ nombre: 'Luis' })).toEqual({ id: 6 })
    expect(api.post).toHaveBeenCalledWith('/usuarios', { nombre: 'Luis' })
  })

  it('actualiza un usuario', async () => {
    api.put.mockResolvedValue({ data: { id: 6, nombre: 'Luis P.' } })
    expect(await actualizarUsuario(6, { nombre: 'Luis P.' })).toEqual({ id: 6, nombre: 'Luis P.' })
    expect(api.put).toHaveBeenCalledWith('/usuarios/6', { nombre: 'Luis P.' })
  })

  it('elimina un usuario', async () => {
    api.delete.mockResolvedValue({})
    await eliminarUsuario(6)
    expect(api.delete).toHaveBeenCalledWith('/usuarios/6')
  })

  it('activa o desactiva una cuenta con PATCH /estado', async () => {
    api.patch.mockResolvedValue({ data: { id: 6, activo: false } })
    expect(await cambiarEstadoUsuario(6, false)).toEqual({ id: 6, activo: false })
    expect(api.patch).toHaveBeenCalledWith('/usuarios/6/estado', { activo: false })
  })
})
