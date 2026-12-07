import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'

vi.mock('../services/reporteService', () => ({ obtenerResumen: vi.fn(), obtenerCriticos: vi.fn() }))

import * as reporteService from '../services/reporteService'
import { ReportesProvider, useReportes } from './ReportesContext'

const wrapper = ({ children }) => <ReportesProvider>{children}</ReportesProvider>

describe('ReportesContext', () => {
  beforeEach(() => vi.clearAllMocks())

  it('cargarResumen entrega los datos del período', async () => {
    reporteService.obtenerResumen.mockResolvedValue({ citas: { total: 3 } })
    const { result } = renderHook(() => useReportes(), { wrapper })

    let respuesta
    await act(async () => {
      respuesta = await result.current.cargarResumen('2026-11-01', '2026-11-30')
    })

    expect(reporteService.obtenerResumen).toHaveBeenCalledWith('2026-11-01', '2026-11-30')
    expect(respuesta).toEqual({ ok: true, datos: { citas: { total: 3 } } })
  })

  it('cargarResumen devuelve el mensaje de la API si el período es inválido', async () => {
    reporteService.obtenerResumen.mockRejectedValue({ response: { status: 400, data: { mensaje: 'El período no puede superar un año' } } })
    const { result } = renderHook(() => useReportes(), { wrapper })

    let respuesta
    await act(async () => {
      respuesta = await result.current.cargarResumen('2020-01-01', '2026-01-01')
    })

    expect(respuesta).toEqual({ ok: false, error: 'El período no puede superar un año' })
  })

  it('cargarCriticos entrega servicios y días críticos, o el error de la API', async () => {
    reporteService.obtenerCriticos.mockResolvedValueOnce({ servicios: [], dias: [] })
    reporteService.obtenerCriticos.mockRejectedValueOnce({ response: { status: 403, data: {} } })
    const { result } = renderHook(() => useReportes(), { wrapper })

    let ok, mal
    await act(async () => {
      ok = await result.current.cargarCriticos(14, 3)
      mal = await result.current.cargarCriticos(14, 3)
    })

    expect(reporteService.obtenerCriticos).toHaveBeenCalledWith(14, 3)
    expect(ok).toEqual({ ok: true, datos: { servicios: [], dias: [] } })
    expect(mal).toEqual({ ok: false, error: 'No tienes permiso para realizar esta acción.' })
  })

  it('usar useReportes fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useReportes())).toThrow('useReportes debe usarse dentro de un ReportesProvider')
    silencio.mockRestore()
  })
})
