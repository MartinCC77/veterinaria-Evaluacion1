// Página: AdminReportes (ruta "/admin/reportes"). Cifras de la clínica en un período, calculadas por la API.
import { useEffect, useState } from 'react'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import SelectorPeriodo from '../components/organisms/SelectorPeriodo'
import ResumenReporte from '../components/organisms/ResumenReporte'
import { useReportes } from '../context/ReportesContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { fechaHoy } from '../utils/filtros'
import { periodoAlrededor } from '../utils/periodos'

export default function AdminReportes() {
  const { cargarResumen } = useReportes()
  const [resumen, setResumen] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  useTituloPagina('Reportes')

  async function consultar(desde, hasta) {
    setCargando(true)
    const resultado = await cargarResumen(desde, hasta)
    if (resultado.ok) {
      setResumen(resultado.datos)
      setError('')
    } else {
      setError(resultado.error)
    }
    setCargando(false)
  }

  // Al entrar se muestra un mes hacia atrás y un mes hacia adelante (incluye las citas que vienen)
  const inicial = periodoAlrededor(fechaHoy())
  useEffect(() => {
    consultar(inicial.desde, inicial.hasta)
  }, [])

  return (
    <PlantillaAdmin>
      <h1 className="h2 text-primary mb-3">Reportes</h1>
      <SelectorPeriodo inicial={inicial} onConsultar={consultar} />

      {error !== '' && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {cargando && <p role="status">Calculando el reporte...</p>}
      {!cargando && resumen !== null && <ResumenReporte resumen={resumen} />}
    </PlantillaAdmin>
  )
}
