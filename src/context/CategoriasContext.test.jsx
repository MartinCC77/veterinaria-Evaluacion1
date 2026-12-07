import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

vi.mock('../services/categoriaService', () => ({
  listarCategorias: vi.fn(),
  crearCategoria: vi.fn(),
  actualizarCategoria: vi.fn(),
}))

import * as categoriaService from '../services/categoriaService'
import { CategoriasProvider, useCategorias } from './CategoriasContext'

const wrapper = ({ children }) => <CategoriasProvider>{children}</CategoriasProvider>
const LISTA = [
  { id: 1, nombre: 'Consulta', descripcion: 'Atención médica', servicios: 2 },
  { id: 2, nombre: 'Prevención', descripcion: null, servicios: 1 },
]

describe('CategoriasContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    categoriaService.listarCategorias.mockResolvedValue(LISTA)
  })

  it('carga las categorías y expone sus nombres', async () => {
    const { result } = renderHook(() => useCategorias(), { wrapper })

    await waitFor(() => expect(result.current.categorias).toEqual(['Consulta', 'Prevención']))

    expect(result.current.detalle).toEqual(LISTA)
  })

  it('si la API no responde mantiene la lista vacía sin romper la página', async () => {
    categoriaService.listarCategorias.mockRejectedValue(new Error('sin red'))
    const { result } = renderHook(() => useCategorias(), { wrapper })

    await waitFor(() => expect(categoriaService.listarCategorias).toHaveBeenCalled())

    expect(result.current.categorias).toEqual([])
  })

  it('crear envía el nombre recortado y recarga', async () => {
    categoriaService.crearCategoria.mockResolvedValue({ id: 3 })
    const { result } = renderHook(() => useCategorias(), { wrapper })
    await waitFor(() => expect(result.current.categorias).toHaveLength(2))

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear('  Cirugía ')
    })

    expect(categoriaService.crearCategoria).toHaveBeenCalledWith({ nombre: 'Cirugía', descripcion: null })
    expect(respuesta).toEqual({ ok: true })
    expect(categoriaService.listarCategorias).toHaveBeenCalledTimes(2)
  })

  it('crear devuelve el error de la API si el nombre está repetido', async () => {
    categoriaService.crearCategoria.mockRejectedValue({ response: { status: 409, data: { mensaje: 'La categoría ya existe' } } })
    const { result } = renderHook(() => useCategorias(), { wrapper })
    await waitFor(() => expect(result.current.categorias).toHaveLength(2))

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear('Consulta')
    })

    expect(respuesta).toEqual({ ok: false, error: 'La categoría ya existe' })
  })

  it('renombrar busca la categoría por su nombre y conserva la descripción', async () => {
    categoriaService.actualizarCategoria.mockResolvedValue({})
    const { result } = renderHook(() => useCategorias(), { wrapper })
    await waitFor(() => expect(result.current.categorias).toHaveLength(2))

    let respuesta
    await act(async () => {
      respuesta = await result.current.renombrar('Consulta', 'Consultas')
    })

    expect(categoriaService.actualizarCategoria).toHaveBeenCalledWith(1, { nombre: 'Consultas', descripcion: 'Atención médica' })
    expect(respuesta).toEqual({ ok: true })
  })

  it('renombrar una categoría que no existe devuelve un error sin llamar a la API', async () => {
    const { result } = renderHook(() => useCategorias(), { wrapper })
    await waitFor(() => expect(result.current.categorias).toHaveLength(2))

    let respuesta
    await act(async () => {
      respuesta = await result.current.renombrar('Inexistente', 'Otra')
    })

    expect(respuesta).toEqual({ ok: false, error: 'La categoría no existe.' })
    expect(categoriaService.actualizarCategoria).not.toHaveBeenCalled()
  })

  it('usar useCategorias fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useCategorias())).toThrow('useCategorias debe usarse dentro de un CategoriasProvider')
    silencio.mockRestore()
  })
})
