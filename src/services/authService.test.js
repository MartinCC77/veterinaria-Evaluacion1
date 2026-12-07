import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('./api', () => ({ api: { get: vi.fn(), post: vi.fn(), put: vi.fn(), patch: vi.fn(), delete: vi.fn() } }))

import { api } from './api'
import { login, registro } from './authService'

describe('authService', () => {
  beforeEach(() => vi.clearAllMocks())

  it('login envía las credenciales a /auth/login y devuelve token y usuario', async () => {
    api.post.mockResolvedValue({ data: { token: 'abc', usuario: { id: 1 } } })
    const datos = await login({ correo: 'a@b.cl', contrasena: 'x' })
    expect(api.post).toHaveBeenCalledWith('/auth/login', { correo: 'a@b.cl', contrasena: 'x' })
    expect(datos).toEqual({ token: 'abc', usuario: { id: 1 } })
  })

  it('registro envía los datos a /auth/registro', async () => {
    api.post.mockResolvedValue({ data: { id: 2 } })
    expect(await registro({ nombre: 'Ana' })).toEqual({ id: 2 })
    expect(api.post).toHaveBeenCalledWith('/auth/registro', { nombre: 'Ana' })
  })

  it('deja pasar el error de la API para que el contexto lo traduzca', async () => {
    api.post.mockRejectedValue(new Error('401'))
    await expect(login({})).rejects.toThrow('401')
  })
})
