// Página: AdminAvisos (ruta "/admin/avisos"). Vacunas por vencer o vencidas de todos los pacientes.
import { useState } from 'react'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import TablaAvisosVacunas from '../components/organisms/TablaAvisosVacunas'
import { useClinico } from '../context/ClinicoContext'
import { useTituloPagina } from '../hooks/useTituloPagina'

const PERIODOS = [7, 15, 30, 60, 90]

export default function AdminAvisos() {
  const { avisos, cargandoAvisos, recargarAvisos } = useClinico()
  const [dias, setDias] = useState(30)
  useTituloPagina('Avisos de vacunas')

  function cambiarPeriodo(evento) {
    const nuevo = Number(evento.target.value)
    setDias(nuevo)
    recargarAvisos(nuevo)
  }

  return (
    <PlantillaAdmin>
      <h1 className="h2 text-primary mb-3">Avisos de vacunas</h1>
      <div className="mb-3" style={{ maxWidth: '20rem' }}>
        <label htmlFor="periodo-avisos" className="form-label fw-semibold">
          Vencen en los próximos
        </label>
        <select id="periodo-avisos" className="form-select" value={dias} onChange={cambiarPeriodo}>
          {PERIODOS.map((p) => (
            <option key={p} value={p}>
              {p} días
            </option>
          ))}
        </select>
      </div>
      {cargandoAvisos ? <p role="status">Cargando avisos...</p> : <TablaAvisosVacunas avisos={avisos} />}
    </PlantillaAdmin>
  )
}
