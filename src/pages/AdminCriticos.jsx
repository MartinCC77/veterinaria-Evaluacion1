// Página: AdminCriticos (ruta "/admin/criticos"). Ítems críticos calculados por la API:
// servicios con solicitudes pendientes y próximos días con pocas horas libres.
import { useEffect, useState } from 'react'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import TablaCriticos from '../components/organisms/TablaCriticos'
import TablaDiasCriticos from '../components/organisms/TablaDiasCriticos'
import { useReportes } from '../context/ReportesContext'
import { useTituloPagina } from '../hooks/useTituloPagina'

const VENTANAS = [7, 14, 30]
const UMBRALES = [1, 2, 3, 5]

export default function AdminCriticos() {
  const { cargarCriticos } = useReportes()
  const [dias, setDias] = useState(14)
  const [umbral, setUmbral] = useState(3)
  const [criticos, setCriticos] = useState(null)
  const [error, setError] = useState('')
  useTituloPagina('Ítems críticos')

  useEffect(() => {
    async function cargar() {
      const resultado = await cargarCriticos(dias, umbral)
      if (resultado.ok) {
        setCriticos(resultado.datos)
        setError('')
      } else {
        setError(resultado.error)
      }
    }
    cargar()
  }, [dias, umbral])

  return (
    <PlantillaAdmin>
      <h1 className="h2 text-primary mb-2">Ítems críticos</h1>
      <p className="text-muted">
        Un servicio es crítico cuando acumula solicitudes pendientes de revisar, y un día es crítico cuando quedan pocas
        horas libres para atender: conviene actuar primero sobre estos casos.
      </p>

      <div className="row mb-3">
        <div className="col-md-4">
          <label htmlFor="criticos-dias" className="form-label fw-semibold">
            Revisar los próximos
          </label>
          <select id="criticos-dias" className="form-select" value={dias} onChange={(e) => setDias(Number(e.target.value))}>
            {VENTANAS.map((v) => (
              <option key={v} value={v}>
                {v} días
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <label htmlFor="criticos-umbral" className="form-label fw-semibold">
            Pocas horas libres: hasta
          </label>
          <select id="criticos-umbral" className="form-select" value={umbral} onChange={(e) => setUmbral(Number(e.target.value))}>
            {UMBRALES.map((u) => (
              <option key={u} value={u}>
                {u} {u === 1 ? 'hora libre' : 'horas libres'}
              </option>
            ))}
          </select>
        </div>
      </div>

      {error !== '' && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {criticos === null && error === '' && <p role="status">Calculando ítems críticos...</p>}
      {criticos !== null && (
        <>
          <h2 className="h5">Servicios con solicitudes pendientes</h2>
          <TablaCriticos filas={criticos.servicios} />
          <h2 className="h5 mt-4">Días con pocas horas libres</h2>
          <TablaDiasCriticos filas={criticos.dias} />
        </>
      )}
    </PlantillaAdmin>
  )
}
