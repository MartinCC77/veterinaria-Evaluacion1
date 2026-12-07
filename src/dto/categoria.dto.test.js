import { describe, it, expect } from 'vitest'
import { categoriaRequestDto } from './categoria.dto'

describe('categoriaRequestDto', () => {
  it('recorta el nombre y deja la descripción en null si no viene', () => {
    expect(categoriaRequestDto('  Cirugía ')).toEqual({ nombre: 'Cirugía', descripcion: null })
  })

  it('deja la descripción en null si es solo espacios', () => {
    expect(categoriaRequestDto('Cirugía', '   ').descripcion).toBeNull()
  })

  it('conserva la descripción recortada', () => {
    expect(categoriaRequestDto('Cirugía', ' Procedimientos ').descripcion).toBe('Procedimientos')
  })
})
