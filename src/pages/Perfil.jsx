// Página: Perfil (ruta "/perfil"). Cualquier persona con sesión consulta y actualiza sus datos.
import { useState } from 'react'
import LayoutPrincipal from '../components/templates/LayoutPrincipal'
import FormularioPerfil from '../components/organisms/FormularioPerfil'
import { useAuth } from '../context/AuthContext'
import { useTituloPagina } from '../hooks/useTituloPagina'

export default function Perfil() {
  const { usuario, actualizarPerfil } = useAuth()
  const [guardado, setGuardado] = useState(false)
  const [error, setError] = useState('')
  useTituloPagina('Mi perfil')

  async function guardar(cambios) {
    setGuardado(false)
    setError('')
    const resultado = await actualizarPerfil(cambios)
    if (resultado.ok) {
      setGuardado(true)
    } else {
      setError(resultado.error)
    }
  }

  return (
    <LayoutPrincipal>
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <h1 className="h2 text-primary mb-3">Mi perfil</h1>
          {guardado && (
            <div className="alert alert-success" role="status">
              Tus cambios se guardaron.
            </div>
          )}
          {error !== '' && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}
          {usuario && <FormularioPerfil usuario={usuario} onEnviar={guardar} />}
        </div>
      </div>
    </LayoutPrincipal>
  )
}
