import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'

vi.mock('./AuthContext', () => ({ useAuth: vi.fn() }))
vi.mock('../services/mascotaService', () => ({
  listarMascotas: vi.fn(),
  crearMascota: vi.fn(),
  actualizarMascota: vi.fn(),
  eliminarMascota: vi.fn(),
}))

import * as mascotaService from '../services/mascotaService'
import { useAuth } from './AuthContext'
import { MascotasProvider, useMascotas } from './MascotasContext'

const wrapper = ({ children }) => <MascotasProvider>{children}</MascotasProvider>
const MASCOTAS = [{ id: 1, nombre: 'Cachulo' }]

async function montar() {
  const montado = renderHook(() => useMascotas(), { wrapper })
  await waitFor(() => expect(montado.result.current.cargando).toBe(false))
  return montado
}

describe('MascotasContext', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    useAuth.mockReturnValue({ usuario: { id: 4, rol: 'dueno' } })
    mascotaService.listarMascotas.mockResolvedValue(MASCOTAS)
  })

  it('con sesión carga las mascotas que corresponden a esa persona', async () => {
    const { result } = await montar()
    expect(result.current.mascotas).toEqual(MASCOTAS)
  })

  it('sin sesión no consulta la API', async () => {
    useAuth.mockReturnValue({ usuario: null })
    const { result } = await montar()
    expect(mascotaService.listarMascotas).not.toHaveBeenCalled()
    expect(result.current.mascotas).toEqual([])
  })

  it('si la API falla deja la lista vacía', async () => {
    mascotaService.listarMascotas.mockRejectedValue(new Error('caída'))
    const { result } = await montar()
    expect(result.current.mascotas).toEqual([])
  })

  it('crear envía el DTO (con dueño solo si el personal lo indica) y recarga', async () => {
    mascotaService.crearMascota.mockResolvedValue({ id: 2 })
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.crear({ nombre: ' Rocky ', especie: 'perro', duenoId: '8' })
    })

    expect(mascotaService.crearMascota).toHaveBeenCalledWith(expect.objectContaining({ nombre: 'Rocky', especie: 'perro', duenoId: 8 }))
    expect(respuesta).toEqual({ ok: true, datos: { id: 2 } })
    expect(mascotaService.listarMascotas).toHaveBeenCalledTimes(2)
  })

  it('actualizar y eliminar llaman al servicio con el id y recargan', async () => {
    mascotaService.actualizarMascota.mockResolvedValue({})
    mascotaService.eliminarMascota.mockResolvedValue()
    const { result } = await montar()

    await act(async () => {
      await result.current.actualizar(1, { nombre: 'Cachulo II', especie: 'perro' })
      await result.current.eliminar(1)
    })

    expect(mascotaService.actualizarMascota).toHaveBeenCalledWith(1, expect.objectContaining({ nombre: 'Cachulo II' }))
    expect(mascotaService.eliminarMascota).toHaveBeenCalledWith(1)
    expect(mascotaService.listarMascotas).toHaveBeenCalledTimes(3)
  })

  it('eliminar devuelve el error de la API si la mascota tiene citas', async () => {
    mascotaService.eliminarMascota.mockRejectedValue({ response: { status: 409, data: { mensaje: 'La mascota tiene citas registradas' } } })
    const { result } = await montar()

    let respuesta
    await act(async () => {
      respuesta = await result.current.eliminar(1)
    })

    expect(respuesta).toEqual({ ok: false, error: 'La mascota tiene citas registradas' })
  })

  it('usar useMascotas fuera del proveedor lanza un error claro', () => {
    const silencio = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useMascotas())).toThrow('useMascotas debe usarse dentro de un MascotasProvider')
    silencio.mockRestore()
  })
})
