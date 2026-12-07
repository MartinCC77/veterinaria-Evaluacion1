import { describe, it, expect } from 'vitest'
import { citaRequestDto, reagendarRequestDto } from './cita.dto'

describe('citaRequestDto', () => {
  it('convierte los ids a número y la urgencia a booleano', () => {
    expect(
      citaRequestDto({ mascotaId: '4', servicioId: '2', fecha: '2026-12-10', hora: '10:00', motivo: 'Control', urgencia: 1 }),
    ).toEqual({ mascotaId: 4, servicioId: 2, fecha: '2026-12-10', hora: '10:00', motivo: 'Control', urgencia: true })
  })

  it('sin urgencia indicada envía false y nunca envía precio ni dueño', () => {
    const dto = citaRequestDto({ mascotaId: 1, servicioId: 1, fecha: '2026-12-10', hora: '10:00', motivo: 'x' })
    expect(dto.urgencia).toBe(false)
    expect(dto).not.toHaveProperty('precio')
    expect(dto).not.toHaveProperty('usuarioId')
  })
})

describe('reagendarRequestDto', () => {
  it('envía solo fecha y hora', () => {
    expect(reagendarRequestDto({ fecha: '2026-12-11', hora: '15:30', extra: 'x' })).toEqual({ fecha: '2026-12-11', hora: '15:30' })
  })
})
