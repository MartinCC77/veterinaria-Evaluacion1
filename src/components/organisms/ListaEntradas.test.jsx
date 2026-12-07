import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ListaEntradas from './ListaEntradas'

describe('ListaEntradas', () => {
  it('muestra una tarjeta por entrada', () => {
    const entradas = [
      { id: 1, titulo: 'Primera', fecha: '2026-12-01', resumen: 'a' },
      { id: 2, titulo: 'Segunda', fecha: '2026-12-02', resumen: 'b' },
    ]
    render(<ListaEntradas entradas={entradas} onLeer={() => {}} />)

    expect(screen.getByText('Primera')).toBeInTheDocument()
    expect(screen.getByText('Segunda')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Leer entrada' })).toHaveLength(2)
  })
})
