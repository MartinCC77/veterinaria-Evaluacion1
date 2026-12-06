import { describe, it, expect } from 'vitest'
import { atencionRequestDto, vacunaRequestDto } from './atencion.dto'

const base = {
  mascotaId: '7',
  motivo: ' Control ',
  diagnostico: ' Sano ',
  tratamiento: '',
  medicamentos: '',
  observaciones: '',
  citaId: '',
  proximoControl: '',
  pesoKg: '',
  vacunas: [],
}

describe('atencionRequestDto', () => {
  it('convierte el id de la mascota a número y recorta los textos', () => {
    const dto = atencionRequestDto(base)
    expect(dto.mascotaId).toBe(7)
    expect(dto.motivo).toBe('Control')
    expect(dto.diagnostico).toBe('Sano')
  })

  it('no envía la cita, el control ni el peso cuando están vacíos', () => {
    const dto = atencionRequestDto(base)
    expect(dto).not.toHaveProperty('citaId')
    expect(dto).not.toHaveProperty('proximoControl')
    expect(dto).not.toHaveProperty('pesoKg')
  })

  it('envía cita, control y peso (acepta coma decimal) cuando vienen', () => {
    const dto = atencionRequestDto({ ...base, citaId: '12', proximoControl: '2027-01-10', pesoKg: '12,5' })
    expect(dto.citaId).toBe(12)
    expect(dto.proximoControl).toBe('2027-01-10')
    expect(dto.pesoKg).toBe(12.5)
  })

  it('descarta las filas de vacuna sin nombre', () => {
    const dto = atencionRequestDto({
      ...base,
      vacunas: [
        { nombre: 'Antirrábica', fechaAplicacion: '', fechaVencimiento: '2027-01-01' },
        { nombre: '  ', fechaAplicacion: '', fechaVencimiento: '' },
      ],
    })
    expect(dto.vacunas).toEqual([{ nombre: 'Antirrábica', fechaVencimiento: '2027-01-01' }])
  })
})

describe('vacunaRequestDto', () => {
  it('envía solo las fechas que vienen y el id de la mascota como número', () => {
    expect(vacunaRequestDto({ nombre: 'Triple', mascotaId: '3', fechaAplicacion: '2026-12-01', fechaVencimiento: '' })).toEqual({
      nombre: 'Triple',
      mascotaId: 3,
      fechaAplicacion: '2026-12-01',
    })
  })
})
