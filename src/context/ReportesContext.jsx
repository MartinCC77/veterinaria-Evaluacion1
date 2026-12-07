import { createContext, useContext } from 'react'
import * as reporteService from '../services/reporteService'
import { obtenerMensajeError } from '../utils/errores'

const ReportesContext = createContext(null)

// Los reportes no se guardan en el estado: cada página los consulta cuando los necesita
// y recibe { ok, datos } o { ok: false, error }
export function ReportesProvider({ children }) {
  async function ejecutar(operacion) {
    try {
      return { ok: true, datos: await operacion() }
    } catch (error) {
      return { ok: false, error: obtenerMensajeError(error) }
    }
  }

  function cargarResumen(desde, hasta) {
    return ejecutar(() => reporteService.obtenerResumen(desde, hasta))
  }

  function cargarCriticos(dias, umbral) {
    return ejecutar(() => reporteService.obtenerCriticos(dias, umbral))
  }

  return <ReportesContext.Provider value={{ cargarResumen, cargarCriticos }}>{children}</ReportesContext.Provider>
}

export function useReportes() {
  const contexto = useContext(ReportesContext)
  if (!contexto) {
    throw new Error('useReportes debe usarse dentro de un ReportesProvider')
  }
  return contexto
}
