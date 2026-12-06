import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ComprobanteDetalle from './ComprobanteDetalle'

const comprobante = {
  codigo: 'VSM-000012',
  estado: 'confirmada',
  emitidoEn: '2026-12-04T10:15:30',
  dueno: { nombre: 'Juan Pérez', correo: 'juan@correo.cl', telefono: null },
  mascota: { id: 1, nombre: 'Cachulo', especie: 'perro' },
  servicio: { id: 1, codigo: 'CON-001', nombre: 'Consulta general', categoria: 'Consulta' },
  fecha: '2027-01-12',
  hora: '10:00',
  motivo: 'Control general',
  urgencia: true,
  precioBase: 18000,
  recargoUrgencia: 10000,
  total: 28000,
  historial: [
    { estado: 'pendiente', nota: 'Solicitud creada', fecha: '2026-12-04T10:15:30', por: 'Juan Pérez' },
    { estado: 'confirmada', nota: 'Cita confirmada', fecha: '2026-12-04T11:00:00', por: 'Recepcionista San Marcos' },
  ],
}

describe('ComprobanteDetalle', () => {
  it('muestra el código, los datos de la cita y el total', () => {
    render(<ComprobanteDetalle comprobante={comprobante} />)

    expect(screen.getByTestId('codigo-comprobante')).toHaveTextContent('VSM-000012')
    expect(screen.getByText(/Cachulo \(perro\)/)).toBeInTheDocument()
    expect(screen.getByText(/2027-01-12 a las 10:00/)).toBeInTheDocument()
    expect(screen.getByTestId('total-comprobante')).toHaveTextContent('$28.000')
  })

  it('muestra el recargo por urgencia solo cuando corresponde', () => {
    const { rerender } = render(<ComprobanteDetalle comprobante={comprobante} />)
    expect(screen.getByText('Recargo por urgencia')).toBeInTheDocument()

    rerender(<ComprobanteDetalle comprobante={{ ...comprobante, urgencia: false, recargoUrgencia: 0, total: 18000 }} />)
    expect(screen.queryByText('Recargo por urgencia')).not.toBeInTheDocument()
  })

  it('lista el historial de estados con quién hizo cada cambio', () => {
    render(<ComprobanteDetalle comprobante={comprobante} />)

    expect(screen.getByText('Solicitud creada')).toBeInTheDocument()
    expect(screen.getByText('Recepcionista San Marcos')).toBeInTheDocument()
    expect(screen.getByText('2026-12-04 11:00')).toBeInTheDocument()
  })
})
