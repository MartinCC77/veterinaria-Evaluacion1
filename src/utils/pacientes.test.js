import { describe, it, expect } from 'vitest'
import { filtrarPacientes } from './pacientes'

const mascotas = [
  { id: 1, nombre: 'Cachulo', dueno: 'Juan Pérez', especie: 'perro', raza: 'Mestizo' },
  { id: 2, nombre: 'Michi', dueno: 'Ana Soto', especie: 'gato', raza: null },
]

describe('filtrarPacientes', () => {
  it('devuelve todos si la búsqueda está vacía', () => {
    expect(filtrarPacientes(mascotas, '   ')).toHaveLength(2)
  })

  it('busca por nombre de la mascota sin importar mayúsculas', () => {
    expect(filtrarPacientes(mascotas, 'CACH').map((m) => m.id)).toEqual([1])
  })

  it('busca por dueño, especie y raza', () => {
    expect(filtrarPacientes(mascotas, 'soto').map((m) => m.id)).toEqual([2])
    expect(filtrarPacientes(mascotas, 'gato').map((m) => m.id)).toEqual([2])
    expect(filtrarPacientes(mascotas, 'mestizo').map((m) => m.id)).toEqual([1])
  })

  it('no falla con campos vacíos y devuelve lista vacía si nada coincide', () => {
    expect(filtrarPacientes(mascotas, 'dragón')).toEqual([])
  })
})
