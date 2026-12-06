// Página: MisMascotas (ruta "/mis-mascotas"). El dueño registra, edita y elimina a sus mascotas.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import LayoutPrincipal from '../components/templates/LayoutPrincipal'
import FormularioMascota from '../components/organisms/FormularioMascota'
import TablaMascotas from '../components/organisms/TablaMascotas'
import BannerAvisosVacunas from '../components/organisms/BannerAvisosVacunas'
import Boton from '../components/atoms/Boton'
import { useMascotas } from '../context/MascotasContext'
import { useClinico } from '../context/ClinicoContext'
import { useTituloPagina } from '../hooks/useTituloPagina'

export default function MisMascotas() {
  const navigate = useNavigate()
  const { mascotas, cargando, crear, actualizar, eliminar } = useMascotas()
  const { avisos } = useClinico()
  // null = sin formulario, 'nueva' = registrar, o la mascota que se está editando
  const [modo, setModo] = useState(null)
  const [error, setError] = useState('')
  useTituloPagina('Mis mascotas')

  async function guardar(datos) {
    const resultado = modo === 'nueva' ? await crear(datos) : await actualizar(modo.id, datos)
    if (!resultado.ok) {
      setError(resultado.error)
      return
    }
    setError('')
    setModo(null)
  }

  async function borrar(mascota) {
    setError('')
    const resultado = await eliminar(mascota.id)
    if (!resultado.ok) {
      setError(resultado.error)
    }
  }

  return (
    <LayoutPrincipal>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 text-primary mb-0">Mis mascotas</h1>
        {modo === null && <Boton onClick={() => setModo('nueva')}>Registrar mascota</Boton>}
      </div>

      <BannerAvisosVacunas avisos={avisos} />

      {modo !== null && (
        <FormularioMascota
          key={modo === 'nueva' ? 'nueva' : modo.id}
          mascota={modo === 'nueva' ? null : modo}
          onEnviar={guardar}
          onCancelar={() => {
            setModo(null)
            setError('')
          }}
          errorGeneral={error}
        />
      )}

      {modo === null && error !== '' && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      {cargando ? (
        <p role="status">Cargando tus mascotas...</p>
      ) : (
        <TablaMascotas
          mascotas={mascotas}
          onEditar={(m) => setModo(m)}
          onEliminar={borrar}
          onHistorial={(m) => navigate(`/mis-mascotas/${m.id}/historial`)}
        />
      )}
    </LayoutPrincipal>
  )
}
