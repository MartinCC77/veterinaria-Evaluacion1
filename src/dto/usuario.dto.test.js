import { describe, it, expect } from 'vitest'
import { loginRequestDto, registroRequestDto, usuarioRequestDto } from './usuario.dto'

describe('loginRequestDto', () => {
  it('normaliza el correo y envía la clave tal cual', () => {
    expect(loginRequestDto({ correo: '  Juan@Correo.CL ', clave: ' abc 123' })).toEqual({
      correo: 'juan@correo.cl',
      contrasena: ' abc 123',
    })
  })
})

describe('registroRequestDto', () => {
  it('recorta el nombre, normaliza el correo y no envía el rol', () => {
    const dto = registroRequestDto({ nombre: ' Ana Soto ', correo: 'ANA@correo.cl', clave: 'secreta1' })
    expect(dto).toEqual({ nombre: 'Ana Soto', correo: 'ana@correo.cl', contrasena: 'secreta1' })
    expect(dto).not.toHaveProperty('rol')
  })
})

describe('usuarioRequestDto', () => {
  const base = { nombre: ' Luis ', correo: 'LUIS@correo.cl', rol: 'veterinario' }

  it('arma el cuerpo sin teléfono ni clave si el formulario no los trae', () => {
    expect(usuarioRequestDto(base)).toEqual({ nombre: 'Luis', correo: 'luis@correo.cl', rol: 'veterinario' })
  })

  it('envía el teléfono (aunque sea vacío) y la clave solo si vienen', () => {
    expect(usuarioRequestDto({ ...base, telefono: ' 912345678 ', clave: 'nueva123' })).toMatchObject({
      telefono: '912345678',
      contrasena: 'nueva123',
    })
    expect(usuarioRequestDto({ ...base, telefono: '', clave: '' })).toMatchObject({ telefono: '' })
    expect(usuarioRequestDto({ ...base, telefono: '', clave: '' })).not.toHaveProperty('contrasena')
  })
})
