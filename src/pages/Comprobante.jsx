// Página: Comprobante (ruta "/comprobante/:id"). Lo consultan el dueño de la cita y el personal.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LayoutPrincipal from '../components/templates/LayoutPrincipal'
import ComprobanteDetalle from '../components/organisms/ComprobanteDetalle'
import Boton from '../components/atoms/Boton'
import { useCitas } from '../context/CitasContext'
import { useAuth } from '../context/AuthContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { esPersonal } from '../utils/permisos'

export default function Comprobante() {
  const navigate = useNavigate()
  const params = useParams()
  const { comprobante } = useCitas()
  const { usuario } = useAuth()
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  useTituloPagina('Comprobante de cita')

  useEffect(() => {
    let vigente = true
    comprobante(params.id).then((resultado) => {
      if (!vigente) {
        return
      }
      if (resultado.ok) {
        setDatos(resultado.datos)
      } else {
        setError(resultado.error)
      }
    })
    return () => {
      vigente = false
    }
  }, [params.id])

  const volver = esPersonal(usuario) ? () => navigate('/admin/citas') : () => navigate('/mis-citas')

  return (
    <LayoutPrincipal>
      <h1 className="h2 text-primary mb-3">Comprobante de cita</h1>
      {error !== '' && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {error === '' && datos === null && <p role="status">Cargando comprobante...</p>}
      {datos !== null && <ComprobanteDetalle comprobante={datos} />}
      <div className="d-flex flex-wrap gap-2 mt-3">
        <Boton variante="outline-primary" onClick={volver}>
          Volver
        </Boton>
        {datos !== null && (
          <Boton variante="outline-secondary" onClick={() => window.print()}>
            Imprimir
          </Boton>
        )}
      </div>
    </LayoutPrincipal>
  )
}
