import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

vi.mock('./AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../services/citaService', () => ({
  listarCitas: vi.fn(),
  listarCitasDeUsuario: vi.fn(),
  crearCita: vi.fn(),
  confirmarCita: vi.fn(),
  reagendarCita: vi.fn(),
  cancelarCita: vi.fn(),
  obtenerComprobante: vi.fn(),
}))

import * as citaService from '../services/citaService'
import { useAuth } from './AuthContext'
import { CitasProvider, useCitas } from './CitasContext'

const wrapper = ({ children }) => <CitasProvider>{children}</CitasProvider>
const CITAS = [{ id: 1, estado: 'pendiente' }]
const ERROR_409 = { response: { status: 409, data: { mensaje: 'Ese horario ya está ocupado por otra cita confirmada' } } }

async function montar() {
  const montado = renderHook(() => useCitas(), { wrapper })
  await waitFor(() => expect(montado.result.current.cargando).toBe(false))
  return montado
}

describe('CitasContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({ usuario: { id: 1, rol: 'recepcionista' } })
    citaService.listarCitas.mockResolvedValue(CITAS)
  })

  it('con sesión carga las citas que la API entrega a esa persona', async () => {
    const { result } = await montar()
    expect(result.current.citas).toEqual(CITAS)
  })

  it('sin sesión no consulta la API y deja la lista vacía', async () => {
    useAuth.mockReturnValue({ usuario: null })
    const { result } = await montar()
    expect(citaService.listarCitas).not.toHaveBeenCalled()
    expect(result.current.citas).toEqual([])
  })

  it('si la API falla deja la lista vacía', async () => {
    citaService.listarCitas.mockRejectedValue(new Error('caída'))
    const { result } = await montar()
    expect(result.current.citas).toEqual([])
  })

  it('crear envía el DTO con ids numéricos, devuelve la cita creada y recarga', async () => {
    citaService.crearCita.mockResolvedValue({ id: 9, codigo: 'VSM-000009' })
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear({ mascotaId: '4', servicioId: '2', fecha: '2026-12-10', hora: '10:00', motivo: 'Control' })
    })

    expect(citaService.crearCita).toHaveBeenCalledWith({
      mascotaId: 4,
      servicioId: 2,
      fecha: '2026-12-10',
      hora: '10:00',
      motivo: 'Control',
      urgencia: false,
    })
    expect(respuesta).toEqual({ ok: true, datos: { id: 9, codigo: 'VSM-000009' } })
    expect(citaService.listarCitas).toHaveBeenCalledTimes(2)
  })

  it('crear devuelve el 409 de la API cuando la franja está ocupada', async () => {
    citaService.crearCita.mockRejectedValue(ERROR_409)
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear({ mascotaId: 1, servicioId: 1, fecha: '2026-12-10', hora: '10:00', motivo: 'x' })
    })

    expect(respuesta).toEqual({ ok: false, error: 'Ese horario ya está ocupado por otra cita confirmada' })
  })

  it('confirmar, reagendar y cancelar llaman al servicio y recargan', async () => {
    citaService.confirmarCita.mockResolvedValue({})
    citaService.reagendarCita.mockResolvedValue({})
    citaService.cancelarCita.mockResolvedValue({})
    const { result } = await montar()

    await act(async () => {
      await result.current.confirmar(1)
      await result.current.reagendar(1, { fecha: '2026-12-12', hora: '11:00', otro: 'x' })
      await result.current.cancelar(1)
    })

    expect(citaService.confirmarCita).toHaveBeenCalledWith(1)
    expect(citaService.reagendarCita).toHaveBeenCalledWith(1, { fecha: '2026-12-12', hora: '11:00' })
    expect(citaService.cancelarCita).toHaveBeenCalledWith(1)
    expect(citaService.listarCitas).toHaveBeenCalledTimes(4)
  })

  it('confirmar devuelve el 409 cuando el horario ya está ocupado', async () => {
    citaService.confirmarCita.mockRejectedValue(ERROR_409)
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.confirmar(1)
    })

    expect(respuesta.ok).toBe(false)
    expect(respuesta.error).toMatch(/ya está ocupado/)
  })

  it('comprobante y citasDeUsuario se consultan sin guardarse en el estado', async () => {
    citaService.obtenerComprobante.mockResolvedValue({ codigo: 'VSM-000001', historial: [] })
    citaService.listarCitasDeUsuario.mockResolvedValue([{ id: 5 }])
    const { result } = await montar()

    let comprobante, historial
    await act(async () => {
      comprobante = await result.current.comprobante(1)
      historial = await result.current.citasDeUsuario(7)
    })

    expect(comprobante).toEqual({ ok: true, datos: { codigo: 'VSM-000001', historial: [] } })
    expect(historial).toEqual({ ok: true, datos: [{ id: 5 }] })
    expect(citaService.listarCitasDeUsuario).toHaveBeenCalledWith(7)
    expect(result.current.citas).toEqual(CITAS)
  })

  it('comprobante y citasDeUsuario devuelven el error de la API (por ejemplo 403)', async () => {
    citaService.obtenerComprobante.mockRejectedValue({ response: { status: 403, data: {} } })
    citaService.listarCitasDeUsuario.mockRejectedValue({ response: { status: 403, data: {} } })
    const { result } = await montar()

    let a, b
    await act(async () => {
      a = await result.current.comprobante(1)
      b = await result.current.citasDeUsuario(7)
    })

    expect(a).toEqual({ ok: false, error: 'No tienes permiso para realizar esta acción.' })
    expect(b.ok).toBe(false)
  })

  it('usar useCitas fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useCitas())).toThrow('useCitas debe usarse dentro de un CitasProvider')
    silencio.mockRestore()
  })
})
