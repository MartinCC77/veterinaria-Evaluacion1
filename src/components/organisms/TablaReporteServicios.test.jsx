import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TablaReporteServicios from './TablaReporteServicios'

describe('TablaReporteServicios', () => {
  it('muestra servicio, categoría, solicitudes, confirmadas e ingresos con formato', () => {
    render(
      <TablaReporteServicios
        filas={[{ servicioId: 1, servicio: 'Vacunación', categoria: 'Prevención', citas: 4, confirmadas: 3, ingresos: 48000 }]}
      />,
    )

    expect(screen.getByText('Vacunación')).toBeInTheDocument()
    expect(screen.getByText('Prevención')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('$48.000')).toBeInTheDocument()
  })

  it('muestra un aviso si no hay solicitudes en el período', () => {
    render(<TablaReporteServicios filas={[]} />)
    expect(screen.getByText('No hay solicitudes en este período.')).toBeInTheDocument()
  })
})
