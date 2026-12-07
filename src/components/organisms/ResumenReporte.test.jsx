import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ResumenReporte from './ResumenReporte'

const resumen = {
  desde: '2026-11-06',
  hasta: '2026-12-06',
  citas: { total: 10, pendientes: 2, confirmadas: 5, reagendadas: 1, canceladas: 2, urgencias: 3, ingresosConfirmados: 125000 },
  porServicio: [{ servicioId: 1, servicio: 'Vacunación', categoria: 'Prevención', citas: 6, confirmadas: 4, ingresos: 80000 }],
  atenciones: { total: 7, porVeterinario: [{ veterinario: 'Dra. Rojas', atenciones: 7 }] },
  pacientesNuevos: { total: 4, porEspecie: [{ especie: 'perro', cantidad: 3 }, { especie: 'gato', cantidad: 1 }] },
  vacunasAplicadas: 9,
  citasPorDia: [{ fecha: '2026-12-01', citas: 3 }],
}

describe('ResumenReporte', () => {
  it('muestra el período y las cifras principales', () => {
    render(<ResumenReporte resumen={resumen} />)

    expect(screen.getByText(/del 2026-11-06 al 2026-12-06/)).toBeInTheDocument()
    expect(screen.getByText('10')).toBeInTheDocument()
    expect(screen.getByText('$125.000')).toBeInTheDocument()
    expect(screen.getByText('9')).toBeInTheDocument()
    expect(screen.getByText(/2 pendientes · 5 confirmadas/)).toBeInTheDocument()
  })

  it('explica por qué fecha se cuenta cada cifra', () => {
    render(<ResumenReporte resumen={resumen} />)
    expect(screen.getByText(/se cuentan por la fecha de la cita/i)).toBeInTheDocument()
  })

  it('muestra los desgloses por servicio, veterinario, especie y día', () => {
    render(<ResumenReporte resumen={resumen} />)

    expect(screen.getByText('$80.000')).toBeInTheDocument()
    expect(screen.getByText('Dra. Rojas')).toBeInTheDocument()
    expect(screen.getByText('perro')).toBeInTheDocument()
    expect(screen.getByText('2026-12-01')).toBeInTheDocument()
  })

  it('avisa cuando el período no tiene datos', () => {
    const vacio = {
      ...resumen,
      citas: { total: 0, pendientes: 0, confirmadas: 0, reagendadas: 0, canceladas: 0, urgencias: 0, ingresosConfirmados: 0 },
      porServicio: [],
      atenciones: { total: 0, porVeterinario: [] },
      pacientesNuevos: { total: 0, porEspecie: [] },
      vacunasAplicadas: 0,
      citasPorDia: [],
    }
    render(<ResumenReporte resumen={vacio} />)

    expect(screen.getByText('No hay atenciones en este período.')).toBeInTheDocument()
    expect(screen.getByText('No hay pacientes nuevos en este período.')).toBeInTheDocument()
    expect(screen.getAllByText('No hay solicitudes en este período.').length).toBeGreaterThanOrEqual(1)
  })
})
