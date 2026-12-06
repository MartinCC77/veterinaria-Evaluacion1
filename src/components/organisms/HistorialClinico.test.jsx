import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import HistorialClinico from './HistorialClinico'

const historial = {
  mascota: { id: 1, nombre: 'Cachulo' },
  atenciones: [
    {
      id: 10,
      motivo: 'Control anual',
      diagnostico: 'Sano',
      tratamiento: 'Reposo',
      medicamentos: null,
      pesoKg: 12.5,
      proximoControl: '2027-06-01',
      observaciones: null,
      veterinario: 'Dra. Rojas',
      citaCodigo: 'VSM-000001',
      fecha: '2026-12-01T10:00:00',
      vacunas: [],
    },
  ],
  vacunas: [
    { id: 1, nombre: 'Antirrábica', fechaAplicacion: '2026-06-01', fechaVencimiento: '2027-06-01' },
    { id: 2, nombre: 'Triple', fechaAplicacion: '2025-01-01', fechaVencimiento: '2026-01-01' },
    { id: 3, nombre: 'Desparasitante', fechaAplicacion: '2026-11-01', fechaVencimiento: null },
  ],
}

describe('HistorialClinico', () => {
  it('muestra las atenciones con diagnóstico, peso, control y veterinario', () => {
    render(<HistorialClinico historial={historial} hoy="2026-12-06" />)

    expect(screen.getByText('Control anual')).toBeInTheDocument()
    expect(screen.getByText('Sano')).toBeInTheDocument()
    expect(screen.getByText(/12.5 kg/)).toBeInTheDocument()
    expect(screen.getByText('2027-06-01', { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByText(/Dra. Rojas/)).toBeInTheDocument()
    expect(screen.getByText(/cita VSM-000001/)).toBeInTheDocument()
  })

  it('no muestra los datos opcionales que faltan', () => {
    render(<HistorialClinico historial={historial} hoy="2026-12-06" />)
    expect(screen.queryByText(/Medicamentos/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Observaciones/)).not.toBeInTheDocument()
  })

  it('marca cada vacuna como vigente, vencida o sin vencimiento', () => {
    render(<HistorialClinico historial={historial} hoy="2026-12-06" />)

    expect(screen.getByText('Vigente')).toBeInTheDocument()
    expect(screen.getByText('Vencida')).toBeInTheDocument()
    expect(screen.getByText('Sin vencimiento')).toBeInTheDocument()
  })

  it('avisa cuando no hay atenciones ni vacunas', () => {
    render(<HistorialClinico historial={{ mascota: { id: 1 }, atenciones: [], vacunas: [] }} />)

    expect(screen.getByText(/aún no hay atenciones/i)).toBeInTheDocument()
    expect(screen.getByText(/aún no hay vacunas/i)).toBeInTheDocument()
  })
})
