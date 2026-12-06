import { describe, it, expect } from 'vitest'
import { describirVencimiento, colorAviso, soloFecha } from './vacunas'

describe('describirVencimiento', () => {
  it('describe una vacuna por vencer', () => {
    expect(describirVencimiento(20)).toBe('vence en 20 días')
    expect(describirVencimiento(1)).toBe('vence en 1 día')
  })

  it('describe una vacuna que vence hoy', () => {
    expect(describirVencimiento(0)).toBe('vence hoy')
  })

  it('describe una vacuna ya vencida', () => {
    expect(describirVencimiento(-5)).toBe('venció hace 5 días')
    expect(describirVencimiento(-1)).toBe('venció hace 1 día')
  })
})

describe('colorAviso', () => {
  it('rojo si está vencida y amarillo si está por vencer', () => {
    expect(colorAviso('vencida')).toBe('danger')
    expect(colorAviso('por vencer')).toBe('warning')
  })
})

describe('soloFecha', () => {
  it('deja solo el día de una fecha con hora', () => {
    expect(soloFecha('2026-12-06T10:30:00')).toBe('2026-12-06')
  })

  it('usa un guion si no hay fecha', () => {
    expect(soloFecha(null)).toBe('-')
  })
})
