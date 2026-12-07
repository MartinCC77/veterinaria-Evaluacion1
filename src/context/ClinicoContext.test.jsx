import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

vi.mock('./AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../services/clinicoService', () => ({
  listarAvisos: vi.fn(),
  obtenerHistorial: vi.fn(),
  registrarAtencion: vi.fn(),
}))
vi.mock('../services/duenoService', () => ({ listarDuenos: vi.fn() }))

import * as clinicoService from '../services/clinicoService'
import * as duenoService from '../services/duenoService'
import { useAuth } from './AuthContext'
import { ClinicoProvider, useClinico } from './ClinicoContext'

const wrapper = ({ children }) => <ClinicoProvider>{children}</ClinicoProvider>
const AVISOS = [{ vacunaId: 1, vacuna: 'Antirrábica', estado: 'por vencer' }]

async function montar() {
  const montado = renderHook(() => useClinico(), { wrapper })
  await waitFor(() => expect(montado.result.current.cargandoAvisos).toBe(false))
  return montado
}

describe('ClinicoContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({ usuario: { id: 4, rol: 'dueno' } })
    clinicoService.listarAvisos.mockResolvedValue(AVISOS)
  })

  it('con sesión carga los avisos de vacunas (30 días por defecto)', async () => {
    const { result } = await montar()
    expect(result.current.avisos).toEqual(AVISOS)
    expect(clinicoService.listarAvisos).toHaveBeenCalledWith(30)
  })

  it('sin sesión no consulta los avisos', async () => {
    useAuth.mockReturnValue({ usuario: null })
    const { result } = await montar()
    expect(clinicoService.listarAvisos).not.toHaveBeenCalled()
    expect(result.current.avisos).toEqual([])
  })

  it('si la API falla deja los avisos vacíos', async () => {
    clinicoService.listarAvisos.mockRejectedValue(new Error('caída'))
    const { result } = await montar()
    expect(result.current.avisos).toEqual([])
  })

  it('recargarAvisos acepta otro período', async () => {
    const { result } = await montar()

    await act(async () => {
      await result.current.recargarAvisos(90)
    })

    expect(clinicoService.listarAvisos).toHaveBeenLastCalledWith(90)
  })

  it('obtenerHistorial devuelve los datos o el error de la API', async () => {
    clinicoService.obtenerHistorial.mockResolvedValueOnce({ atenciones: [], vacunas: [] })
    clinicoService.obtenerHistorial.mockRejectedValueOnce({ response: { status: 403, data: { mensaje: 'No puedes ver esta mascota' } } })
    const { result } = await montar()

    let ok, mal
    await act(async () => {
      ok = await result.current.obtenerHistorial(1)
      mal = await result.current.obtenerHistorial(2)
    })

    expect(ok).toEqual({ ok: true, datos: { atenciones: [], vacunas: [] } })
    expect(mal).toEqual({ ok: false, error: 'No puedes ver esta mascota' })
  })

  it('registrarAtencion envía el DTO y vuelve a pedir los avisos (una vacuna nueva los cambia)', async () => {
    clinicoService.registrarAtencion.mockResolvedValue({ id: 3 })
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.registrarAtencion({
        mascotaId: '4',
        motivo: ' Control ',
        diagnostico: 'Sano',
        vacunas: [{ nombre: 'Triple', fechaAplicacion: '', fechaVencimiento: '2027-01-01' }],
      })
    })

    expect(clinicoService.registrarAtencion).toHaveBeenCalledWith(
      expect.objectContaining({ mascotaId: 4, motivo: 'Control', vacunas: [{ nombre: 'Triple', fechaVencimiento: '2027-01-01' }] }),
    )
    expect(respuesta).toEqual({ ok: true, datos: { id: 3 } })
    expect(clinicoService.listarAvisos).toHaveBeenCalledTimes(2)
  })

  it('registrarAtencion devuelve el error y no recarga los avisos', async () => {
    clinicoService.registrarAtencion.mockRejectedValue({ response: { status: 409, data: { mensaje: 'Esa cita ya tiene una atención registrada' } } })
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.registrarAtencion({ mascotaId: 1, motivo: 'x', diagnostico: 'y' })
    })

    expect(respuesta).toEqual({ ok: false, error: 'Esa cita ya tiene una atención registrada' })
    expect(clinicoService.listarAvisos).toHaveBeenCalledTimes(1)
  })

  it('cargarDuenos entrega la lista de clientes para crear fichas', async () => {
    duenoService.listarDuenos.mockResolvedValue([{ id: 4, nombre: 'Juan' }])
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.cargarDuenos()
    })

    expect(respuesta).toEqual({ ok: true, datos: [{ id: 4, nombre: 'Juan' }] })
  })

  it('usar useClinico fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useClinico())).toThrow('useClinico debe usarse dentro de un ClinicoProvider')
    silencio.mockRestore()
  })
})
