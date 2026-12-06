import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioMascota from './FormularioMascota'

describe('FormularioMascota', () => {
  it('muestra los errores y no envía si falta el nombre y la especie', async () => {
    const onEnviar = vi.fn()
    render(<FormularioMascota onEnviar={onEnviar} />)

    await userEvent.click(screen.getByRole('button', { name: /registrar mascota/i }))

    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(2)
    expect(onEnviar).not.toHaveBeenCalled()
  })

  it('envía los datos de la mascota nueva cuando todo es válido', async () => {
    const onEnviar = vi.fn()
    render(<FormularioMascota onEnviar={onEnviar} />)

    await userEvent.type(screen.getByLabelText('Nombre'), '  Rocky ')
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'perro')
    await userEvent.type(screen.getByLabelText(/raza/i), 'Mestizo')
    await userEvent.selectOptions(screen.getByLabelText(/sexo/i), 'macho')
    await userEvent.click(screen.getByRole('button', { name: /registrar mascota/i }))

    expect(onEnviar).toHaveBeenCalledWith({
      nombre: 'Rocky',
      especie: 'perro',
      raza: 'Mestizo',
      sexo: 'macho',
      fechaNacimiento: '',
      observaciones: '',
    })
  })

  it('rechaza una fecha de nacimiento futura', async () => {
    const onEnviar = vi.fn()
    render(<FormularioMascota onEnviar={onEnviar} hoy="2026-10-14" />)

    await userEvent.type(screen.getByLabelText('Nombre'), 'Rocky')
    await userEvent.selectOptions(screen.getByLabelText('Especie'), 'perro')
    await userEvent.type(screen.getByLabelText(/fecha de nacimiento/i), '2030-01-01')
    await userEvent.click(screen.getByRole('button', { name: /registrar mascota/i }))

    expect(screen.getByText(/no puede ser futura/i)).toBeInTheDocument()
    expect(onEnviar).not.toHaveBeenCalled()
  })

  it('al editar, parte con los datos de la mascota y cambia el texto del botón', () => {
    const mascota = { id: 1, nombre: 'Michi', especie: 'gato', raza: 'Siamés', sexo: 'hembra', fechaNacimiento: '2022-08-02' }
    render(<FormularioMascota mascota={mascota} onEnviar={() => {}} />)

    expect(screen.getByLabelText('Nombre')).toHaveValue('Michi')
    expect(screen.getByRole('button', { name: /guardar cambios/i })).toBeInTheDocument()
  })

  it('avisa a la página cuando se cancela', async () => {
    const onCancelar = vi.fn()
    render(<FormularioMascota onEnviar={() => {}} onCancelar={onCancelar} />)

    await userEvent.click(screen.getByRole('button', { name: /cancelar/i }))

    expect(onCancelar).toHaveBeenCalledTimes(1)
  })
  describe('cuando el personal crea la ficha de un cliente', () => {
    const duenos = [
      { id: 4, nombre: 'Juan Pérez', correo: 'juan@correo.cl' },
      { id: 8, nombre: 'Ana Soto', correo: 'ana@correo.cl' },
    ]

    it('exige elegir el dueño', async () => {
      const onEnviar = vi.fn()
      render(<FormularioMascota duenos={duenos} onEnviar={onEnviar} />)

      await userEvent.type(screen.getByLabelText('Nombre'), 'Rocky')
      await userEvent.selectOptions(screen.getByLabelText('Especie'), 'perro')
      await userEvent.click(screen.getByRole('button', { name: /registrar mascota/i }))

      expect(screen.getByText('Selecciona el dueño.')).toBeInTheDocument()
      expect(onEnviar).not.toHaveBeenCalled()
    })

    it('envía el dueño elegido junto con los datos de la mascota', async () => {
      const onEnviar = vi.fn()
      render(<FormularioMascota duenos={duenos} onEnviar={onEnviar} />)

      await userEvent.selectOptions(screen.getByLabelText('Dueño'), '8')
      await userEvent.type(screen.getByLabelText('Nombre'), 'Rocky')
      await userEvent.selectOptions(screen.getByLabelText('Especie'), 'perro')
      await userEvent.click(screen.getByRole('button', { name: /registrar mascota/i }))

      expect(onEnviar.mock.calls[0][0]).toMatchObject({ duenoId: '8', nombre: 'Rocky', especie: 'perro' })
    })

    it('al editar una ficha no permite cambiar el dueño', () => {
      render(<FormularioMascota mascota={{ id: 1, nombre: 'Rocky', especie: 'perro' }} duenos={duenos} onEnviar={() => {}} />)
      expect(screen.queryByLabelText('Dueño')).not.toBeInTheDocument()
    })
  })
})
