import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Footer from './Footer'

describe('Footer', () => {
  it('muestra el símbolo de derechos y el año', () => {
    render(<Footer onNavegar={() => {}} />)
    expect(screen.getByText(/© 2026 Veterinaria San Marcos/)).toBeInTheDocument()
  })

  it('muestra la ubicación de la clínica', () => {
    render(<Footer onNavegar={() => {}} />)
    expect(screen.getByText(/Rancagua/)).toBeInTheDocument()
  })

  it('el enlace "Volver al inicio" navega a la portada sin recargar la página', async () => {
    const onNavegar = vi.fn()
    render(<Footer onNavegar={onNavegar} />)

    await userEvent.click(screen.getByRole('link', { name: 'Volver al inicio' }))

    expect(onNavegar).toHaveBeenCalledWith('/')
  })
})
