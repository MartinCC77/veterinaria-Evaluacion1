import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TarjetaEntrada from './TarjetaEntrada'

const entrada = { id: 1, titulo: 'Cuidados en verano', fecha: '2026-12-01', resumen: 'Consejos para el calor' }

describe('TarjetaEntrada', () => {
  it('muestra título, fecha y resumen de la entrada', () => {
    render(<TarjetaEntrada entrada={entrada} onLeer={() => {}} />)
    expect(screen.getByText('Cuidados en verano')).toBeInTheDocument()
    expect(screen.getByText('2026-12-01')).toBeInTheDocument()
    expect(screen.getByText('Consejos para el calor')).toBeInTheDocument()
  })

  it('al pulsar "Leer entrada" avisa cuál se quiere leer', async () => {
    const onLeer = vi.fn()
    render(<TarjetaEntrada entrada={entrada} onLeer={onLeer} />)

    await userEvent.click(screen.getByRole('button', { name: 'Leer entrada' }))

    expect(onLeer).toHaveBeenCalledWith(entrada)
  })
})
