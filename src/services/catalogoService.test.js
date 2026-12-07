import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

import { api } from './api'
import { listarServicios, obtenerServicio, crearServicio, actualizarServicio, eliminarServicio } from './servicioService'
import { listarCategorias, crearCategoria, actualizarCategoria, eliminarCategoria } from './categoriaService'

describe('servicioService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lista y obtiene servicios', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }] })
    expect(await listarServicios()).toEqual([{ id: 1 }])
    expect(api.get).toHaveBeenCalledWith('/servicios')

    api.get.mockResolvedValue({ data: { id: 3 } })
    expect(await obtenerServicio(3)).toEqual({ id: 3 })
    expect(api.get).toHaveBeenCalledWith('/servicios/3')
  })

  it('crea, actualiza y elimina un servicio', async () => {
    api.post.mockResolvedValue({ data: { id: 9 } })
    expect(await crearServicio({ nombre: 'Baño' })).toEqual({ id: 9 })
    expect(api.post).toHaveBeenCalledWith('/servicios', { nombre: 'Baño' })

    api.put.mockResolvedValue({ data: { id: 9, nombre: 'Baño medicado' } })
    expect(await actualizarServicio(9, { nombre: 'Baño medicado' })).toEqual({ id: 9, nombre: 'Baño medicado' })
    expect(api.put).toHaveBeenCalledWith('/servicios/9', { nombre: 'Baño medicado' })

    api.delete.mockResolvedValue({})
    await eliminarServicio(9)
    expect(api.delete).toHaveBeenCalledWith('/servicios/9')
  })
})

describe('categoriaService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lista las categorías', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1, nombre: 'Consulta' }] })
    expect(await listarCategorias()).toEqual([{ id: 1, nombre: 'Consulta' }])
    expect(api.get).toHaveBeenCalledWith('/categorias')
  })

  it('crea, renombra y elimina una categoría', async () => {
    api.post.mockResolvedValue({ data: { id: 4 } })
    expect(await crearCategoria({ nombre: 'Cirugía' })).toEqual({ id: 4 })
    expect(api.post).toHaveBeenCalledWith('/categorias', { nombre: 'Cirugía' })

    api.put.mockResolvedValue({ data: { id: 4, nombre: 'Cirugías' } })
    expect(await actualizarCategoria(4, { nombre: 'Cirugías' })).toEqual({ id: 4, nombre: 'Cirugías' })
    expect(api.put).toHaveBeenCalledWith('/categorias/4', { nombre: 'Cirugías' })

    api.delete.mockResolvedValue({})
    await eliminarCategoria(4)
    expect(api.delete).toHaveBeenCalledWith('/categorias/4')
  })
})
