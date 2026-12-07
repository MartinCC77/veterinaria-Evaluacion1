import { describe, it, expect } from 'vitest'
import { mascotaRequestDto } from './mascota.dto'

describe('mascotaRequestDto', () => {
  it('recorta los textos y deja vacíos los datos opcionales que faltan', () => {
    expect(mascotaRequestDto({ nombre: ' Rocky ', especie: 'perro' })).toEqual({
      nombre: 'Rocky',
      especie: 'perro',
      raza: '',
      sexo: '',
      fechaNacimiento: '',
      observaciones: '',
    })
  })

  it('no envía el dueño si no viene (el dueño registra la suya)', () => {
    expect(mascotaRequestDto({ nombre: 'Rocky', especie: 'perro' })).not.toHaveProperty('duenoId')
  })

  it('envía el dueño como número cuando el personal registra la ficha de un cliente', () => {
    expect(mascotaRequestDto({ nombre: 'Rocky', especie: 'perro', duenoId: '8' }).duenoId).toBe(8)
  })
})
