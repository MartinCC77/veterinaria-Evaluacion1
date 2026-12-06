import { describe, it, expect } from 'vitest'
import { esPersonal, esAdministrador, gestionaCitas, gestionaFichas, esClinico, etiquetaRol } from './permisos'

describe('esPersonal', () => {
  it('es verdadero para el administrador, la recepcionista y el veterinario', () => {
    expect(esPersonal({ rol: 'administrador' })).toBe(true)
    expect(esPersonal({ rol: 'recepcionista' })).toBe(true)
    expect(esPersonal({ rol: 'veterinario' })).toBe(true)
  })

  it('es falso para un dueño de mascota', () => {
    expect(esPersonal({ rol: 'dueno' })).toBe(false)
  })

  it('es falso si nadie inició sesión (null)', () => {
    expect(esPersonal(null)).toBe(false)
  })
})

describe('esAdministrador', () => {
  it('es verdadero solo para el administrador', () => {
    expect(esAdministrador({ rol: 'administrador' })).toBe(true)
    expect(esAdministrador({ rol: 'recepcionista' })).toBe(false)
  })
})

describe('gestionaCitas', () => {
  it('lo hacen el administrador y la recepcionista, no el veterinario ni el dueño', () => {
    expect(gestionaCitas({ rol: 'administrador' })).toBe(true)
    expect(gestionaCitas({ rol: 'recepcionista' })).toBe(true)
    expect(gestionaCitas({ rol: 'veterinario' })).toBe(false)
    expect(gestionaCitas({ rol: 'dueno' })).toBe(false)
  })
})

describe('gestionaFichas', () => {
  it('lo hacen el administrador y la recepción, no el veterinario ni el dueño', () => {
    expect(gestionaFichas({ rol: 'administrador' })).toBe(true)
    expect(gestionaFichas({ rol: 'recepcionista' })).toBe(true)
    expect(gestionaFichas({ rol: 'veterinario' })).toBe(false)
    expect(gestionaFichas({ rol: 'dueno' })).toBe(false)
    expect(gestionaFichas(null)).toBe(false)
  })
})

describe('esClinico', () => {
  it('lo son el veterinario y el administrador, no la recepcionista', () => {
    expect(esClinico({ rol: 'veterinario' })).toBe(true)
    expect(esClinico({ rol: 'administrador' })).toBe(true)
    expect(esClinico({ rol: 'recepcionista' })).toBe(false)
    expect(esClinico(null)).toBe(false)
  })
})

describe('etiquetaRol', () => {
  it('devuelve el nombre legible de cada rol', () => {
    expect(etiquetaRol('administrador')).toBe('Administrador')
    expect(etiquetaRol('veterinario')).toBe('Veterinario')
    expect(etiquetaRol('dueno')).toBe('Dueño de mascota')
  })

  it('devuelve el mismo texto si el rol no se conoce', () => {
    expect(etiquetaRol('otro')).toBe('otro')
  })
})
