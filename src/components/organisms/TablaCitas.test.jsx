import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TablaCitas from './TablaCitas'

const citas = [
  { id: 1, fecha: '2026-12-10', hora: '10:00', mascota: 'Cachulo', especie: 'perro', servicioNombre: 'Consulta general', estado: 'pendiente' },
  { id: 2, fecha: '2026-12-11', hora: '15:30', mascota: 'Michi', especie: 'gato', servicioNombre: 'Vacunación', estado: 'confirmada' },
]

describe('TablaCitas', () => {
  it('avisa cuando no hay citas', () => {
    render(<TablaCitas citas={[]} />)
    expect(screen.getByText(/aún no tienes citas/i)).toBeInTheDocument()
  })

  it('muestra fecha, hora, mascota, servicio y estado de cada cita', () => {
    render(<TablaCitas citas={citas} />)

    expect(screen.getByText('Cachulo')).toBeInTheDocument()
    expect(screen.getByText('15:30')).toBeInTheDocument()
    expect(screen.getByText('Vacunación')).toBeInTheDocument()
    expect(screen.queryByText('Comprobante')).not.toBeInTheDocument()
  })

  it('con onVerComprobante muestra un botón por cita y avisa cuál se eligió', async () => {
    const onVer = vi.fn()
    render(<TablaCitas citas={citas} onVerComprobante={onVer} />)

    const botones = screen.getAllByRole('button', { name: 'Comprobante' })
    expect(botones).toHaveLength(2)

    await userEvent.click(botones[1])
    expect(onVer).toHaveBeenCalledWith(citas[1])
  })
})
