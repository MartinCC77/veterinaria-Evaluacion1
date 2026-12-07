import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TablaDiasCriticos from './TablaDiasCriticos'

describe('TablaDiasCriticos', () => {
  it('muestra las horas libres de cada día y distingue "sin horas" de "pocas horas"', () => {
    render(
      <TablaDiasCriticos
        filas={[
          { fecha: '2026-12-10', horasLibres: 0, horasTotales: 13 },
          { fecha: '2026-12-11', horasLibres: 2, horasTotales: 13 },
        ]}
      />,
    )

    expect(screen.getByText('0 de 13')).toBeInTheDocument()
    expect(screen.getByText('2 de 13')).toBeInTheDocument()
    expect(screen.getByText('Sin horas libres')).toBeInTheDocument()
    expect(screen.getByText('Pocas horas libres')).toBeInTheDocument()
  })

  it('avisa cuando ningún día es crítico', () => {
    render(<TablaDiasCriticos filas={[]} />)
    expect(screen.getByText(/ningún día próximo/i)).toBeInTheDocument()
  })
})
