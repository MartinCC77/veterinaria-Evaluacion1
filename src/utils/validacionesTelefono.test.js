import { describe, it, expect } from 'vitest'
import { validarTelefono } from './validaciones'

describe('validarTelefono', () => {
  it('acepta un teléfono vacío porque es opcional', () => {
    expect(validarTelefono('')).toBe('')
    expect(validarTelefono('   ')).toBe('')
  })

  it('acepta números con +, espacios, paréntesis y guiones', () => {
    expect(validarTelefono('+56 9 1234 5678')).toBe('')
    expect(validarTelefono('(72) 223-4455')).toBe('')
  })

  it('rechaza un teléfono muy corto o con letras', () => {
    expect(validarTelefono('123')).not.toBe('')
    expect(validarTelefono('abcdefghij')).not.toBe('')
  })
})
