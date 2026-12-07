import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TablaCriticos from './TablaCriticos'

const filas = [
  { servicioId: 1, servicio: 'Vacunación', categoria: 'Prevención', citasPendientes: 3 },
  { servicioId: 2, servicio: 'Consulta general', categoria: 'Consulta', citasPendientes: 2 },
]

describe('TablaCriticos', () => {
  it('lista cada servicio crítico con su categoría y marca la situación', () => {
    render(<TablaCriticos filas={filas} />)

    expect(screen.getByText('Vacunación')).toBeInTheDocument()
    expect(screen.getByText('Consulta')).toBeInTheDocument()
    expect(screen.getAllByText('Crítico')).toHaveLength(2)
  })

  it('muestra la cantidad de solicitudes pendientes', () => {
    render(<TablaCriticos filas={filas} />)
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('muestra un aviso si no hay servicios críticos', () => {
    render(<TablaCriticos filas={[]} />)
    expect(screen.getByText('No hay servicios críticos en este momento.')).toBeInTheDocument()
  })
})
