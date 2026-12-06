// Página: HistorialMascota (ruta "/mis-mascotas/:id/historial"). El dueño ve el historial
// clínico y de vacunas de su mascota. La API responde 403 si la mascota es de otra persona.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LayoutPrincipal from '../components/templates/LayoutPrincipal'
import HistorialClinico from '../components/organisms/HistorialClinico'
import BannerAvisosVacunas from '../components/organisms/BannerAvisosVacunas'
import Boton from '../components/atoms/Boton'
import { useClinico } from '../context/ClinicoContext'
import { useTituloPagina } from '../hooks/useTituloPagina'

export default function HistorialMascota() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { obtenerHistorial, avisos } = useClinico()
  const [historial, setHistorial] = useState(null)
  const [error, setError] = useState('')
  useTituloPagina('Historial de la mascota')

  useEffect(() => {
    async function cargar() {
      const resultado = await obtenerHistorial(id)
      if (resultado.ok) {
        setHistorial(resultado.datos)
      } else {
        setError(resultado.error)
      }
    }
    cargar()
  }, [id])

  return (
    <LayoutPrincipal>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 text-primary mb-0">Historial{historial ? ` de ${historial.mascota.nombre}` : ''}</h1>
        <Boton variante="outline-secondary" onClick={() => navigate('/mis-mascotas')}>
          Volver a mis mascotas
        </Boton>
      </div>
      {error !== '' && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {historial === null && error === '' && <p role="status">Cargando historial...</p>}
      {historial !== null && (
        <>
          <BannerAvisosVacunas avisos={avisos.filter((a) => a.mascotaId === historial.mascota.id)} />
          <HistorialClinico historial={historial} />
        </>
      )}
    </LayoutPrincipal>
  )
}
