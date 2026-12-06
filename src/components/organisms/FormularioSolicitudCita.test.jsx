import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioSolicitudCita from './FormularioSolicitudCita'

const servicios = [
  { id: 1, nombre: 'Consulta general', categoria: 'Consulta', precio: 18000 },
  { id: 2, nombre: 'Vacunación', categoria: 'Prevención', precio: 15000 },
]
const mascotas = [{ id: 7, nombre: 'Cachulo', especie: 'perro', dueno: 'Juan Pérez' }]
const HOY = '2026-10-14'

async function llenarFormulario() {
  await userEvent.selectOptions(screen.getByLabelText('Mascota'), '7')
  await userEvent.type(screen.getByLabelText('Fecha'), '2026-10-20')
  await userEvent.selectOptions(screen.getByLabelText('Hora'), '10:00')
  await userEvent.type(screen.getByLabelText(/motivo/i), 'Control de rutina')
}

describe('FormularioSolicitudCita', () => {
  it('muestra los errores y NO avisa a la página si el formulario está vacío', async () => {
    const onEnviar = vi.fn()
    render(<FormularioSolicitudCita servicios={servicios} mascotas={mascotas} onEnviar={onEnviar} hoy={HOY} />)

    await userEvent.click(screen.getByRole('button', { name: /reservar cita/i }))

    // Se muestran TODOS los errores juntos, no solo el primero
    expect(screen.getAllByRole('alert').length).toBeGreaterThan(3)
    expect(onEnviar).not.toHaveBeenCalled()
  })

  it('avisa a la página con los datos cuando todo es válido', async () => {
    const onEnviar = vi.fn()
    render(<FormularioSolicitudCita servicios={servicios} mascotas={mascotas} servicioInicial={2} onEnviar={onEnviar} hoy={HOY} />)

    await llenarFormulario()
    await userEvent.click(screen.getByRole('button', { name: /reservar cita/i }))

    expect(onEnviar).toHaveBeenCalledTimes(1)
    expect(onEnviar).toHaveBeenCalledWith(
      expect.objectContaining({ mascotaId: 7, servicioId: 2, hora: '10:00', servicioNombre: 'Vacunación', precioFinal: 15000 }),
    )
  })

  it('suma $10.000 al precio cuando se marca la urgencia en una consulta', async () => {
    render(<FormularioSolicitudCita servicios={servicios} mascotas={mascotas} servicioInicial={1} onEnviar={() => {}} hoy={HOY} />)

    expect(screen.getByTestId('precio-final')).toHaveTextContent('$18.000')

    await userEvent.click(screen.getByLabelText(/urgencia fuera de horario/i))

    expect(screen.getByTestId('precio-final')).toHaveTextContent('$28.000')
  })

  it('ofrece solo las horas libres cuando la página las entrega', () => {
    const horas = [
      { hora: '09:00', libre: true },
      { hora: '09:30', libre: false },
    ]
    render(<FormularioSolicitudCita servicios={servicios} mascotas={mascotas} horas={horas} onEnviar={() => {}} hoy={HOY} />)

    expect(screen.getByRole('option', { name: '09:00' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: '09:30' })).not.toBeInTheDocument()
  })

  it('avisa a la página cuando se cambia la fecha, para consultar las horas libres', async () => {
    const onCambioFecha = vi.fn()
    render(<FormularioSolicitudCita servicios={servicios} mascotas={mascotas} onCambioFecha={onCambioFecha} onEnviar={() => {}} hoy={HOY} />)

    await userEvent.type(screen.getByLabelText('Fecha'), '2026-10-20')

    expect(onCambioFecha).toHaveBeenLastCalledWith('2026-10-20')
  })

  it('pide registrar una mascota primero cuando no hay ninguna', async () => {
    const onRegistrarMascota = vi.fn()
    render(<FormularioSolicitudCita servicios={servicios} mascotas={[]} onEnviar={() => {}} onRegistrarMascota={onRegistrarMascota} hoy={HOY} />)

    expect(screen.getByText(/primero debes registrar a tu mascota/i)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /registrar mi mascota/i }))
    expect(onRegistrarMascota).toHaveBeenCalledTimes(1)
  })
})
