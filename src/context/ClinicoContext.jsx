import { createContext, useContext, useEffect, useState } from 'react'
import * as clinicoService from '../services/clinicoService'
import * as duenoService from '../services/duenoService'
import { atencionRequestDto } from '../dto/atencion.dto'
import { obtenerMensajeError } from '../utils/errores'
import { useAuth } from './AuthContext'

const ClinicoContext = createContext(null)

// Lo clínico: avisos de vacunas, historial de una mascota y registro de atenciones
export function ClinicoProvider({ children }) {
  const { usuario } = useAuth()
  const [avisos, setAvisos] = useState([])
  const [cargandoAvisos, setCargandoAvisos] = useState(usuario !== null)

  // El servidor decide cuáles devuelve: el dueño los de sus mascotas y el personal todos
  async function recargarAvisos(dias = 30) {
    if (usuario === null) {
      setAvisos([])
      setCargandoAvisos(false)
      return
    }
    setCargandoAvisos(true)
    try {
      setAvisos(await clinicoService.listarAvisos(dias))
    } catch {
      setAvisos([])
    } finally {
      setCargandoAvisos(false)
    }
  }

  // Se vuelve a cargar al iniciar o cerrar sesión (y al recargar la página)
  useEffect(() => {
    recargarAvisos()
  }, [usuario?.id])

  // Las tres operaciones devuelven { ok, datos } o { ok: false, error }
  async function ejecutar(operacion) {
    try {
      return { ok: true, datos: await operacion() }
    } catch (error) {
      return { ok: false, error: obtenerMensajeError(error) }
    }
  }

  function obtenerHistorial(mascotaId) {
    return ejecutar(() => clinicoService.obtenerHistorial(mascotaId))
  }

  async function registrarAtencion(datos) {
    const resultado = await ejecutar(() => clinicoService.registrarAtencion(atencionRequestDto(datos)))
    if (resultado.ok) {
      // Una vacuna nueva puede cambiar los avisos
      await recargarAvisos()
    }
    return resultado
  }

  function cargarDuenos() {
    return ejecutar(() => duenoService.listarDuenos())
  }

  return (
    <ClinicoContext.Provider
      value={{ avisos, cargandoAvisos, recargarAvisos, obtenerHistorial, registrarAtencion, cargarDuenos }}
    >
      {children}
    </ClinicoContext.Provider>
  )
}

export function useClinico() {
  const contexto = useContext(ClinicoContext)
  if (!contexto) {
    throw new Error('useClinico debe usarse dentro de un ClinicoProvider')
  }
  return contexto
}
