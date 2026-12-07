import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor, render, screen } from '@testing-library/react'

vi.mock('../services/servicioService', () => ({
  listarServicios: vi.fn(),
  crearServicio: vi.fn(),
  actualizarServicio: vi.fn(),
  eliminarServicio: vi.fn(),
}))

import * as servicioService from '../services/servicioService'
import { ServiciosProvider, useServicios } from './ServiciosContext'

const wrapper = ({ children }) => <ServiciosProvider>{children}</ServiciosProvider>
const VACUNACION = {
  id: 1,
  codigo: 'VAC01',
  categoria: 'Prevención',
  nombre: 'Vacunación',
  especie: 'Perros y gatos',
  duracion: 30,
  precio: 15000,
  oferta: false,
  precioOferta: null,
  observaciones: '',
  imagen: 'vacuna.jpg',
}

// Mientras carga, el proveedor no muestra a sus hijos: se espera a que aparezca el contexto
async function montar() {
  const montado = renderHook(() => useServicios(), { wrapper })
  await waitFor(() => expect(montado.result.current).not.toBeNull())
  return montado
}

describe('ServiciosContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    servicioService.listarServicios.mockResolvedValue([VACUNACION])
  })

  it('muestra "Cargando servicios..." mientras espera a la API', () => {
    servicioService.listarServicios.mockReturnValue(new Promise(() => {}))
    render(<ServiciosProvider>contenido</ServiciosProvider>)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando servicios...')
  })

  it('carga el catálogo al iniciar', async () => {
    const { result } = await montar()
    expect(result.current.servicios).toEqual([VACUNACION])
    expect(result.current.error).toBe('')
  })

  it('si la API falla informa el error y deja el catálogo vacío', async () => {
    servicioService.listarServicios.mockRejectedValue({ code: 'ECONNABORTED' })
    const { result } = await montar()
    expect(result.current.servicios).toEqual([])
    expect(result.current.error).toBe('La API tardó demasiado en responder. Intenta de nuevo.')
  })

  it('crear envía el DTO del servicio y recarga el catálogo', async () => {
    servicioService.crearServicio.mockResolvedValue({ id: 2 })
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear({ ...VACUNACION, id: undefined, oferta: true, precioOferta: 12000 })
    })

    expect(servicioService.crearServicio).toHaveBeenCalledWith(expect.objectContaining({ oferta: true, precioOferta: 12000 }))
    expect(respuesta).toEqual({ ok: true })
    expect(servicioService.listarServicios).toHaveBeenCalledTimes(2)
  })

  it('actualizar mezcla los cambios con los datos actuales (sirve para cambiar solo la categoría)', async () => {
    servicioService.actualizarServicio.mockResolvedValue({})
    const { result } = await montar()

    await act(async () => {
      await result.current.actualizar(1, { categoria: 'Consulta' })
    })

    expect(servicioService.actualizarServicio).toHaveBeenCalledWith(
      1,
      expect.objectContaining({ codigo: 'VAC01', nombre: 'Vacunación', precio: 15000, categoria: 'Consulta' }),
    )
  })

  it('eliminar llama a la API y recarga', async () => {
    servicioService.eliminarServicio.mockResolvedValue()
    const { result } = await montar()

    await act(async () => {
      await result.current.eliminar(1)
    })

    expect(servicioService.eliminarServicio).toHaveBeenCalledWith(1)
    expect(servicioService.listarServicios).toHaveBeenCalledTimes(2)
  })

  it('devuelve el error de la API cuando no se puede eliminar (servicio con citas)', async () => {
    servicioService.eliminarServicio.mockRejectedValue({ response: { status: 409, data: { mensaje: 'El servicio tiene citas asociadas' } } })
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.eliminar(1)
    })

    expect(respuesta).toEqual({ ok: false, error: 'El servicio tiene citas asociadas' })
  })

  it('usar useServicios fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useServicios())).toThrow('useServicios debe usarse dentro de un ServiciosProvider')
    silencio.mockRestore()
  })
})
