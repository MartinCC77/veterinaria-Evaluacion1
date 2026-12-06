import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FormularioAtencion from './FormularioAtencion'

const mascota = { id: 5, nombre: 'Cachulo' }
const citas = [{ id: 9, codigo: 'VSM-000009', fecha: '2026-12-10', hora: '10:00', servicioNombre: 'Consulta general' }]

async function llenarBasico() {
  await userEvent.type(screen.getByLabelText('Motivo de la consulta'), 'Control')
  await userEvent.type(screen.getByLabelText('Diagnóstico'), 'Sano')
}

describe('FormularioAtencion', () => {
  it('exige motivo y diagnóstico', async () => {
    const onEnviar = vi.fn()
    render(<FormularioAtencion mascota={mascota} onEnviar={onEnviar} hoy="2026-12-06" />)

    await userEvent.click(screen.getByRole('button', { name: 'Guardar atención' }))

    expect(screen.getByText('El motivo es obligatorio.')).toBeInTheDocument()
    expect(screen.getByText('El diagnóstico es obligatorio.')).toBeInTheDocument()
    expect(onEnviar).not.toHaveBeenCalled()
  })

  it('rechaza un próximo control anterior a hoy y un peso inválido', async () => {
    const onEnviar = vi.fn()
    render(<FormularioAtencion mascota={mascota} onEnviar={onEnviar} hoy="2026-12-06" />)
    await llenarBasico()

    await userEvent.type(screen.getByLabelText('Próximo control (opcional)'), '2026-01-01')
    await userEvent.type(screen.getByLabelText('Peso en kg (opcional)'), 'abc')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar atención' }))

    expect(screen.getByText('El próximo control no puede ser anterior a hoy.')).toBeInTheDocument()
    expect(screen.getByText('El peso debe estar entre 0 y 200 kg.')).toBeInTheDocument()
    expect(onEnviar).not.toHaveBeenCalled()
  })

  it('envía la atención con el id de la mascota', async () => {
    const onEnviar = vi.fn()
    render(<FormularioAtencion mascota={mascota} onEnviar={onEnviar} hoy="2026-12-06" />)
    await llenarBasico()

    await userEvent.click(screen.getByRole('button', { name: 'Guardar atención' }))

    expect(onEnviar).toHaveBeenCalledTimes(1)
    expect(onEnviar.mock.calls[0][0]).toMatchObject({ mascotaId: 5, motivo: 'Control', diagnostico: 'Sano', vacunas: [] })
  })

  it('permite elegir una cita asociada', async () => {
    const onEnviar = vi.fn()
    render(<FormularioAtencion mascota={mascota} citas={citas} onEnviar={onEnviar} hoy="2026-12-06" />)
    await llenarBasico()

    await userEvent.selectOptions(screen.getByLabelText('Cita asociada (opcional)'), '9')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar atención' }))

    expect(onEnviar.mock.calls[0][0].citaId).toBe('9')
  })

  it('agrega y quita filas de vacuna', async () => {
    render(<FormularioAtencion mascota={mascota} onEnviar={() => {}} hoy="2026-12-06" />)

    await userEvent.click(screen.getByRole('button', { name: 'Agregar vacuna' }))
    expect(screen.getByLabelText('Vacuna 1')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Quitar vacuna 1' }))
    expect(screen.queryByLabelText('Vacuna 1')).not.toBeInTheDocument()
  })

  it('valida que el vencimiento de la vacuna no sea anterior a la aplicación', async () => {
    const onEnviar = vi.fn()
    render(<FormularioAtencion mascota={mascota} onEnviar={onEnviar} hoy="2026-12-06" />)
    await llenarBasico()

    await userEvent.click(screen.getByRole('button', { name: 'Agregar vacuna' }))
    await userEvent.type(screen.getByLabelText('Vacuna 1'), 'Antirrábica')
    await userEvent.type(screen.getByLabelText('Fecha de aplicación (vacío = hoy)'), '2026-12-01')
    await userEvent.type(screen.getByLabelText('Vencimiento (opcional)'), '2026-11-01')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar atención' }))

    expect(screen.getByText('El vencimiento no puede ser anterior a la aplicación.')).toBeInTheDocument()
    expect(onEnviar).not.toHaveBeenCalled()
  })

  it('muestra el error general que llega de la API', () => {
    render(<FormularioAtencion mascota={mascota} onEnviar={() => {}} errorGeneral="Esa cita ya tiene una atención" />)
    expect(screen.getByText('Esa cita ya tiene una atención')).toBeInTheDocument()
  })
})
