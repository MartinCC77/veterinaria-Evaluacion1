import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

import { api } from './api'
import {
  listarCitas,
  listarCitasDeUsuario,
  obtenerCita,
  crearCita,
  confirmarCita,
  reagendarCita,
  cancelarCita,
  obtenerComprobante,
} from './citaService'

describe('citaService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('lista las citas sin filtro o filtradas por estado', async () => {
    api.get.mockResolvedValue({ data: [{ id: 1 }] })
    expect(await listarCitas()).toEqual([{ id: 1 }])
    expect(api.get).toHaveBeenCalledWith('/citas', { params: {} })

    await listarCitas('pendiente')
    expect(api.get).toHaveBeenCalledWith('/citas', { params: { estado: 'pendiente' } })
  })

  it('pide las citas de un usuario con ?usuarioId=', async () => {
    api.get.mockResolvedValue({ data: [] })
    await listarCitasDeUsuario(7)
    expect(api.get).toHaveBeenCalledWith('/citas', { params: { usuarioId: 7 } })
  })

  it('obtiene una cita y su comprobante', async () => {
    api.get.mockResolvedValue({ data: { id: 3 } })
    expect(await obtenerCita(3)).toEqual({ id: 3 })
    expect(api.get).toHaveBeenCalledWith('/citas/3')

    await obtenerComprobante(3)
    expect(api.get).toHaveBeenCalledWith('/citas/3/comprobante')
  })

  it('crea una cita', async () => {
    api.post.mockResolvedValue({ data: { id: 8, codigo: 'VSM-000008' } })
    expect(await crearCita({ mascotaId: 1 })).toEqual({ id: 8, codigo: 'VSM-000008' })
    expect(api.post).toHaveBeenCalledWith('/citas', { mascotaId: 1 })
  })

  it('confirma, reagenda y cancela con PATCH', async () => {
    api.patch.mockResolvedValue({ data: { id: 3 } })

    await confirmarCita(3)
    expect(api.patch).toHaveBeenCalledWith('/citas/3/confirmar')

    await reagendarCita(3, { fecha: '2026-12-12', hora: '11:00' })
    expect(api.patch).toHaveBeenCalledWith('/citas/3/reagendar', { fecha: '2026-12-12', hora: '11:00' })

    await cancelarCita(3)
    expect(api.patch).toHaveBeenCalledWith('/citas/3/cancelar')
  })
})
