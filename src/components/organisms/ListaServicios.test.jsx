import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ListaServicios from './ListaServicios'

const servicio = (id, nombre) => ({
  id,
  nombre,
  categoria: 'Consulta',
  especie: 'Perros y gatos',
  duracion: 30,
  precio: 15000,
  oferta: false,
  precioOferta: null,
  imagen: '',
})

describe('ListaServicios', () => {
  it('avisa cuando no hay servicios que coincidan', () => {
    render(<ListaServicios servicios={[]} onSolicitar={() => {}} onVerDetalle={() => {}} />)
    expect(screen.getByText(/no hay servicios que coincidan/i)).toBeInTheDocument()
  })

  it('muestra una tarjeta por servicio', () => {
    render(<ListaServicios servicios={[servicio(1, 'Consulta general'), servicio(2, 'Vacunación')]} onSolicitar={() => {}} onVerDetalle={() => {}} />)
    expect(screen.getByText('Consulta general')).toBeInTheDocument()
    expect(screen.getByText('Vacunación')).toBeInTheDocument()
  })
})
