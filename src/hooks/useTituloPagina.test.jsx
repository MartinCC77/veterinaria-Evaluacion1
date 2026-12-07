import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useTituloPagina } from './useTituloPagina'

describe('useTituloPagina', () => {
  it('pone el título de la página seguido del nombre de la clínica', () => {
    renderHook(() => useTituloPagina('Pacientes'))
    expect(document.title).toBe('Pacientes | Veterinaria San Marcos')
  })

  it('actualiza el título cuando cambia', () => {
    const { rerender } = renderHook(({ t }) => useTituloPagina(t), { initialProps: { t: 'Inicio' } })
    rerender({ t: 'Reportes' })
    expect(document.title).toBe('Reportes | Veterinaria San Marcos')
  })
})
