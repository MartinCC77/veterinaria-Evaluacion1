import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TablaMascotas from './TablaMascotas'

const mascotas = [
  { id: 1, nombre: 'Cachulo', especie: 'perro', raza: 'Mestizo', sexo: 'macho', fechaNacimiento: '2021-03-14' },
  { id: 2, nombre: 'Michi', especie: 'gato', raza: null, sexo: null, fechaNacimiento: null },
]

describe('TablaMascotas', () => {
  it('avisa cuando no hay mascotas', () => {
    render(<TablaMascotas mascotas={[]} onEditar={() => {}} onEliminar={() => {}} />)
    expect(screen.getByText(/aún no hay mascotas registradas/i)).toBeInTheDocument()
  })

  it('lista las mascotas y muestra un guion donde no hay dato', () => {
    render(<TablaMascotas mascotas={mascotas} onEditar={() => {}} onEliminar={() => {}} />)

    expect(screen.getByText('Cachulo')).toBeInTheDocument()
    expect(screen.getByText('Michi')).toBeInTheDocument()
    expect(screen.getAllByText('-').length).toBeGreaterThanOrEqual(3)
  })

  it('avisa a la página cuál mascota se quiere editar', async () => {
    const onEditar = vi.fn()
    render(<TablaMascotas mascotas={mascotas} onEditar={onEditar} onEliminar={() => {}} />)

    await userEvent.click(screen.getAllByRole('button', { name: 'Editar' })[0])

    expect(onEditar).toHaveBeenCalledWith(mascotas[0])
  })

  it('pide confirmación antes de eliminar', async () => {
    const onEliminar = vi.fn()
    render(<TablaMascotas mascotas={mascotas} onEditar={() => {}} onEliminar={onEliminar} />)

    await userEvent.click(screen.getAllByRole('button', { name: 'Eliminar' })[0])
    expect(onEliminar).not.toHaveBeenCalled()

    await userEvent.click(screen.getByRole('button', { name: /sí, eliminar/i }))
    expect(onEliminar).toHaveBeenCalledWith(mascotas[0])
  })

  it('muestra el botón de historial solo si la página lo pide', () => {
    const { rerender } = render(<TablaMascotas mascotas={mascotas} onEditar={() => {}} onEliminar={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Historial' })).not.toBeInTheDocument()

    rerender(<TablaMascotas mascotas={mascotas} onEditar={() => {}} onEliminar={() => {}} onHistorial={() => {}} />)
    expect(screen.getAllByRole('button', { name: 'Historial' })).toHaveLength(2)
  })
})
