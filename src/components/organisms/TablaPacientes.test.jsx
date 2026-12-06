import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import TablaPacientes from './TablaPacientes'

const mascotas = [
  { id: 1, nombre: 'Cachulo', especie: 'perro', raza: 'Mestizo', dueno: 'Juan Pérez' },
  { id: 2, nombre: 'Michi', especie: 'gato', raza: null, dueno: 'Ana Soto' },
]

describe('TablaPacientes', () => {
  it('avisa cuando no hay pacientes', () => {
    render(<TablaPacientes mascotas={[]} />)
    expect(screen.getByText(/no hay pacientes/i)).toBeInTheDocument()
  })

  it('muestra el paciente y su dueño', () => {
    render(<TablaPacientes mascotas={mascotas} />)
    expect(screen.getByText('Cachulo')).toBeInTheDocument()
    expect(screen.getByText('Ana Soto')).toBeInTheDocument()
  })

  it('sin funciones no muestra botones (la recepción no ve lo clínico)', () => {
    render(<TablaPacientes mascotas={mascotas} onEditar={() => {}} />)
    expect(screen.queryByRole('button', { name: 'Ficha clínica' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: 'Editar datos' })).toHaveLength(2)
  })

  it('avisa qué paciente se quiere abrir o editar', async () => {
    const onFicha = vi.fn()
    const onEditar = vi.fn()
    render(<TablaPacientes mascotas={mascotas} onFicha={onFicha} onEditar={onEditar} />)

    await userEvent.click(screen.getAllByRole('button', { name: 'Ficha clínica' })[1])
    await userEvent.click(screen.getAllByRole('button', { name: 'Editar datos' })[0])

    expect(onFicha).toHaveBeenCalledWith(mascotas[1])
    expect(onEditar).toHaveBeenCalledWith(mascotas[0])
  })
})
