import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

import { api } from './api'
import { registrarAtencion, registrarVacuna, obtenerHistorial, listarAvisos } from './clinicoService'
import { listarDuenos } from './duenoService'
import { consultarDisponibilidad } from './disponibilidadService'
import { obtenerResumen, obtenerCriticos } from './reporteService'

describe('clinicoService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('registra una atención y una vacuna', async () => {
    api.post.mockResolvedValue({ data: { id: 1 } })
    expect(await registrarAtencion({ mascotaId: 4 })).toEqual({ id: 1 })
    expect(api.post).toHaveBeenCalledWith('/atenciones', { mascotaId: 4 })

    await registrarVacuna({ mascotaId: 4, nombre: 'Triple' })
    expect(api.post).toHaveBeenCalledWith('/vacunas', { mascotaId: 4, nombre: 'Triple' })
  })

  it('obtiene el historial de una mascota', async () => {
    api.get.mockResolvedValue({ data: { atenciones: [], vacunas: [] } })
    expect(await obtenerHistorial(4)).toEqual({ atenciones: [], vacunas: [] })
    expect(api.get).toHaveBeenCalledWith('/mascotas/4/historial')
  })

  it('lista los avisos de vacunas con 30 días por defecto y con otro período', async () => {
    api.get.mockResolvedValue({ data: [] })
    await listarAvisos()
    expect(api.get).toHaveBeenCalledWith('/vacunas/por-vencer', { params: { dias: 30 } })

    await listarAvisos(90)
    expect(api.get).toHaveBeenCalledWith('/vacunas/por-vencer', { params: { dias: 90 } })
  })
})

describe('duenoService y disponibilidadService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lista los dueños para crear fichas', async () => {
    api.get.mockResolvedValue({ data: [{ id: 2, nombre: 'Juan' }] })
    expect(await listarDuenos()).toEqual([{ id: 2, nombre: 'Juan' }])
    expect(api.get).toHaveBeenCalledWith('/usuarios/duenos')
  })

  it('consulta la disponibilidad de una fecha', async () => {
    api.get.mockResolvedValue({ data: { fecha: '2026-12-10', horas: [] } })
    expect(await consultarDisponibilidad('2026-12-10')).toEqual({ fecha: '2026-12-10', horas: [] })
    expect(api.get).toHaveBeenCalledWith('/disponibilidad', { params: { fecha: '2026-12-10' } })
  })
})

describe('reporteService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('pide el resumen de un período', async () => {
    api.get.mockResolvedValue({ data: { citas: {} } })
    expect(await obtenerResumen('2026-11-01', '2026-11-30')).toEqual({ citas: {} })
    expect(api.get).toHaveBeenCalledWith('/reportes/resumen', { params: { desde: '2026-11-01', hasta: '2026-11-30' } })
  })

  it('pide los ítems críticos con ventana y umbral', async () => {
    api.get.mockResolvedValue({ data: { servicios: [], dias: [] } })
    await obtenerCriticos(14, 3)
    expect(api.get).toHaveBeenCalledWith('/reportes/criticos', { params: { dias: 14, umbral: 3 } })
  })
})
