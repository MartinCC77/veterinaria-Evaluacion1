import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

import { api } from './api'
import { listarMascotas, crearMascota, actualizarMascota, eliminarMascota } from './mascotaService'

describe('mascotaService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lista las mascotas', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }] })
    expect(await listarMascotas()).toEqual([{ id: 1 }])
    expect(api.get).toHaveBeenCalledWith('/mascotas')
  })

  it('crea, actualiza y elimina una mascota', async () => {
    api.post.mockResolvedValue({ data: { id: 5 } })
    expect(await crearMascota({ nombre: 'Rocky' })).toEqual({ id: 5 })
    expect(api.post).toHaveBeenCalledWith('/mascotas', { nombre: 'Rocky' })

    api.put.mockResolvedValue({ data: { id: 5, nombre: 'Rocky II' } })
    expect(await actualizarMascota(5, { nombre: 'Rocky II' })).toEqual({ id: 5, nombre: 'Rocky II' })
    expect(api.put).toHaveBeenCalledWith('/mascotas/5', { nombre: 'Rocky II' })

    api.delete.mockResolvedValue({})
    await eliminarMascota(5)
    expect(api.delete).toHaveBeenCalledWith('/mascotas/5')
  })
})
