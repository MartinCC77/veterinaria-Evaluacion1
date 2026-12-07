import { describe, it, expect } from 'vitest'
import { sumarDias, periodoReciente, periodoProximo, periodoAlrededor, validarPeriodo } from './periodos'

describe('sumarDias', () => {
  it('resta días cruzando el cambio de mes y de año', () => {
    expect(sumarDias('2026-12-06', -30)).toBe('2026-11-06')
    expect(sumarDias('2026-01-05', -10)).toBe('2025-12-26')
  })

  it('suma días', () => {
    expect(sumarDias('2026-02-27', 3)).toBe('2026-03-02')
  })
})

describe('periodoReciente', () => {
  it('entrega los últimos 30 días por defecto', () => {
    expect(periodoReciente('2026-12-06')).toEqual({ desde: '2026-11-06', hasta: '2026-12-06' })
  })

  it('acepta otra cantidad de días', () => {
    expect(periodoReciente('2026-12-06', 7)).toEqual({ desde: '2026-11-29', hasta: '2026-12-06' })
  })
})

describe('periodoProximo', () => {
  it('va desde hoy hasta dentro de 30 días por defecto', () => {
    expect(periodoProximo('2026-12-07')).toEqual({ desde: '2026-12-07', hasta: '2027-01-06' })
  })
})

describe('periodoAlrededor', () => {
  it('mira un mes hacia atrás y un mes hacia adelante por defecto', () => {
    expect(periodoAlrededor('2026-12-07')).toEqual({ desde: '2026-11-07', hasta: '2027-01-06' })
  })

  it('acepta otra cantidad de días y siempre es un período válido para la API', () => {
    const p = periodoAlrededor('2026-12-07', 180, 90)
    expect(p).toEqual({ desde: '2026-06-10', hasta: '2027-03-07' })
    expect(validarPeriodo(p.desde, p.hasta)).toBe('')
  })
})

describe('validarPeriodo', () => {
  it('acepta un período válido', () => {
    expect(validarPeriodo('2026-01-01', '2026-06-30')).toBe('')
  })

  it('exige las dos fechas', () => {
    expect(validarPeriodo('', '2026-06-30')).toMatch(/indica la fecha/i)
    expect(validarPeriodo('2026-01-01', '')).toMatch(/indica la fecha/i)
  })

  it('rechaza fechas invertidas', () => {
    expect(validarPeriodo('2026-06-30', '2026-01-01')).toMatch(/no puede ser posterior/i)
  })

  it('acepta exactamente un año y rechaza más', () => {
    expect(validarPeriodo('2026-01-01', '2027-01-01')).toBe('')
    expect(validarPeriodo('2026-01-01', '2027-01-02')).toBe('El período no puede superar un año.')
  })
})
