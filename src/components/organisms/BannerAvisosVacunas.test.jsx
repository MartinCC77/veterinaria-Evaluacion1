import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import BannerAvisosVacunas from './BannerAvisosVacunas'

const avisos = [
  { vacunaId: 1, mascota: 'Cachulo', vacuna: 'Antirrábica', fechaVencimiento: '2027-01-01', diasRestantes: 20, estado: 'por vencer' },
  { vacunaId: 2, mascota: 'Michi', vacuna: 'Triple felina', fechaVencimiento: '2026-11-01', diasRestantes: -5, estado: 'vencida' },
]

describe('BannerAvisosVacunas', () => {
  it('no muestra nada si no hay avisos', () => {
    const { container } = render(<BannerAvisosVacunas avisos={[]} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('muestra cada aviso con su mascota y los días restantes', () => {
    render(<BannerAvisosVacunas avisos={avisos} />)

    expect(screen.getByText(/Cachulo:/)).toBeInTheDocument()
    expect(screen.getByText(/vence en 20 días/)).toBeInTheDocument()
    expect(screen.getByText(/venció hace 5 días/)).toBeInTheDocument()
  })

  it('usa rojo para la vencida y amarillo para la que está por vencer', () => {
    render(<BannerAvisosVacunas avisos={avisos} />)

    const alertas = screen.getAllByRole('alert')
    expect(alertas[0]).toHaveClass('alert-warning')
    expect(alertas[1]).toHaveClass('alert-danger')
  })
})
