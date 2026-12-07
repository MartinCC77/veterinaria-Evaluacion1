// Página: AdminUsuarioHistorial (ruta "/admin/usuarios/:id/historial").
// Las citas del usuario se piden a la API con GET /citas?usuarioId=
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import TablaCitas from '../components/organisms/TablaCitas'
import Boton from '../components/atoms/Boton'
import { useUsuarios } from '../context/UsuariosContext'
import { useCitas } from '../context/CitasContext'
import { useTituloPagina } from '../hooks/useTituloPagina'

export default function AdminUsuarioHistorial() {
  const navigate = useNavigate()
  const params = useParams()
  const { usuarios } = useUsuarios()
  const { citasDeUsuario } = useCitas()
  const [citas, setCitas] = useState(null)
  const [error, setError] = useState('')
  useTituloPagina('Historial de solicitudes')

  const usuario = usuarios.find((u) => u.id === Number(params.id))

  useEffect(() => {
    async function cargar() {
      const resultado = await citasDeUsuario(params.id)
      if (resultado.ok) {
        setCitas(resultado.datos)
      } else {
        setError(resultado.error)
      }
    }
    cargar()
  }, [params.id])

  return (
    <PlantillaAdmin soloAdministrador>
      {usuario ? (
        <>
          <h1 className="h2 text-primary mb-1">Historial de {usuario.nombre}</h1>
          <p className="text-muted">{usuario.correo}</p>
          {error !== '' && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {citas === null && error === '' && <p role="status">Cargando solicitudes...</p>}
          {citas !== null && <TablaCitas citas={citas} />}
        </>
      ) : (
        <div className="alert alert-danger" role="alert">
          Usuario no encontrado.
        </div>
      )}
      <Boton variante="outline-primary" onClick={() => navigate('/admin/usuarios')}>
        Volver a usuarios
      </Boton>
    </PlantillaAdmin>
  )
}
