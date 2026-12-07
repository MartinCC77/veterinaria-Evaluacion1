import { describe, it, expect } from 'vitest'
import { servicioRequestDto } from './servicio.dto'

const formulario = {
  codigo: 'VAC01',
  categoria: 'Prevención',
  nombre: 'Vacunación',
  especie: 'Perros y gatos',
  duracion: 30,
  precio: 15000,
  oferta: true,
  precioOferta: 12000,
  observaciones: 'Incluye carnet',
  imagen: 'vacuna.jpg',
}

describe('servicioRequestDto', () => {
  it('envía el precio de oferta cuando el servicio está en oferta', () => {
    expect(servicioRequestDto(formulario)).toMatchObject({ oferta: true, precioOferta: 12000 })
  })

  it('si no está en oferta el precio de oferta viaja vacío', () => {
    expect(servicioRequestDto({ ...formulario, oferta: false })).toMatchObject({ oferta: false, precioOferta: null })
  })

  it('convierte oferta a booleano aunque no venga', () => {
    expect(servicioRequestDto({ ...formulario, oferta: undefined }).oferta).toBe(false)
  })

  it('conserva el resto de los datos', () => {
    expect(servicioRequestDto(formulario)).toMatchObject({ codigo: 'VAC01', categoria: 'Prevención', duracion: 30, precio: 15000 })
  })
})
