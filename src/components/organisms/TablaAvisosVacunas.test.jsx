import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import TablaAvisosVacunas from './TablaAvisosVacunas'

const avisos = [
  {
    vacunaId: 1,
    mascota: 'Cachulo',
    dueno: 'Juan Pérez',
    duenoCorreo: 'juan@correo.cl',
    vacuna: 'Antirrábica',
    fechaVencimiento: '2027-01-01',
    diasRestantes: 20,
    estado: 'por vencer',
  },
]

describe('TablaAvisosVacunas', () => {
  it('avisa cuando no hay vacunas por vencer', () => {
    render(<TablaAvisosVacunas avisos={[]} />)
    expect(screen.getByText(/no hay vacunas por vencer/i)).toBeInTheDocument()
  })

  it('muestra paciente, dueño con su correo y el vencimiento', () => {
    render(<TablaAvisosVacunas avisos={avisos} />)

    expect(screen.getByText('Cachulo')).toBeInTheDocument()
    expect(screen.getByText('Juan Pérez')).toBeInTheDocument()
    expect(screen.getByText('juan@correo.cl')).toBeInTheDocument()
    expect(screen.getByText('vence en 20 días')).toBeInTheDocument()
  })
})
