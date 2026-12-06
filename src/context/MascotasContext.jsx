import { createContext, useContext, useEffect, useState } from 'react'
import * as mascotaService from '../services/mascotaService'
import { mascotaRequestDto } from '../dto/mascota.dto'
import { obtenerMensajeError } from '../utils/errores'
import { useAuth } from './AuthContext'

const MascotasContext = createContext(null)

export function MascotasProvider({ children }) {
  const { usuario } = useAuth()
  const [mascotas, setMascotas] = useState([])
  const [cargando, setCargando] = useState(usuario !== null)

  // El servidor decide cuáles devuelve: el dueño las suyas y el personal todas
  async function recargar() {
    if (usuario === null) {
      setMascotas([])
      setCargando(false)
      return
    }
    setCargando(true)
    try {
      setMascotas(await mascotaService.listarMascotas())
    } catch {
      setMascotas([])
    } finally {
      setCargando(false)
    }
  }

  // Se vuelve a cargar al iniciar o cerrar sesión (y al recargar la página)
  useEffect(() => {
    recargar()
  }, [usuario?.id])

  // Ejecuta una operación, recarga la lista y devuelve { ok } o { ok: false, error }
  async function ejecutar(operacion) {
    try {
      const datos = await operacion()
      await recargar()
      return { ok: true, datos }
    } catch (error) {
      return { ok: false, error: obtenerMensajeError(error) }
    }
  }

  function crear(datos) {
    return ejecutar(() => mascotaService.crearMascota(mascotaRequestDto(datos)))
  }

  function actualizar(id, datos) {
    return ejecutar(() => mascotaService.actualizarMascota(id, mascotaRequestDto(datos)))
  }

  function eliminar(id) {
    return ejecutar(() => mascotaService.eliminarMascota(id))
  }

  return (
    <MascotasContext.Provider value={{ mascotas, cargando, recargar, crear, actualizar, eliminar }}>
      {children}
    </MascotasContext.Provider>
  )
}

export function useMascotas() {
  const contexto = useContext(MascotasContext)
  if (!contexto) {
    throw new Error('useMascotas debe usarse dentro de un MascotasProvider')
  }
  return contexto
}
