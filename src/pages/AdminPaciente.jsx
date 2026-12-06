// Página: AdminPaciente (ruta "/admin/pacientes/:id"). Ficha de un paciente.
// Solo el veterinario y el administrador ven el historial clínico y registran atenciones.
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import HistorialClinico from '../components/organisms/HistorialClinico'
import FormularioAtencion from '../components/organisms/FormularioAtencion'
import EtiquetaEspecie from '../components/atoms/EtiquetaEspecie'
import Boton from '../components/atoms/Boton'
import { useMascotas } from '../context/MascotasContext'
import { useCitas } from '../context/CitasContext'
import { useClinico } from '../context/ClinicoContext'
import { useAuth } from '../context/AuthContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { esClinico } from '../utils/permisos'

export default function AdminPaciente() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { mascotas, cargando } = useMascotas()
  const { citas } = useCitas()
  const { obtenerHistorial, registrarAtencion } = useClinico()
  const [historial, setHistorial] = useState(null)
  const [errorHistorial, setErrorHistorial] = useState('')
  const [registrando, setRegistrando] = useState(false)
  const [errorAtencion, setErrorAtencion] = useState('')
  const [exito, setExito] = useState('')
  useTituloPagina('Ficha del paciente')

  const mascota = mascotas.find((m) => String(m.id) === id)
  const clinico = esClinico(usuario)

  async function cargarHistorial() {
    const resultado = await obtenerHistorial(id)
    if (resultado.ok) {
      setHistorial(resultado.datos)
      setErrorHistorial('')
    } else {
      setErrorHistorial(resultado.error)
    }
  }

  useEffect(() => {
    if (clinico) {
      cargarHistorial()
    }
  }, [id, clinico])

  async function guardarAtencion(datos) {
    const resultado = await registrarAtencion(datos)
    if (!resultado.ok) {
      setErrorAtencion(resultado.error)
      return
    }
    setErrorAtencion('')
    setRegistrando(false)
    setExito('La atención quedó registrada en el historial.')
    await cargarHistorial()
  }

  if (cargando) {
    return (
      <PlantillaAdmin>
        <p role="status">Cargando paciente...</p>
      </PlantillaAdmin>
    )
  }

  if (!mascota) {
    return (
      <PlantillaAdmin>
        <div className="alert alert-warning" role="alert">
          No se encontró el paciente solicitado.
        </div>
        <Boton onClick={() => navigate('/admin/pacientes')}>Volver a pacientes</Boton>
      </PlantillaAdmin>
    )
  }

  // Citas de este paciente que todavía se pueden asociar a la atención
  const citasDelPaciente = citas.filter((c) => c.mascotaId === mascota.id && c.estado !== 'cancelada')

  return (
    <PlantillaAdmin>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 text-primary mb-0">{mascota.nombre}</h1>
        <Boton variante="outline-secondary" onClick={() => navigate('/admin/pacientes')}>
          Volver a pacientes
        </Boton>
      </div>

      <div className="card card-body shadow-sm mb-4">
        <p className="mb-1">
          <EtiquetaEspecie especie={mascota.especie} /> {mascota.raza ?? ''} {mascota.sexo ? `· ${mascota.sexo}` : ''}
        </p>
        <p className="mb-1">
          <strong>Dueño:</strong> {mascota.dueno}
        </p>
        <p className="mb-0">
          <strong>Nacimiento:</strong> {mascota.fechaNacimiento ?? '-'}
        </p>
        {mascota.observaciones && (
          <p className="mb-0 mt-1 text-muted">
            <strong>Observaciones:</strong> {mascota.observaciones}
          </p>
        )}
      </div>

      {!clinico && (
        <div className="alert alert-info" role="status">
          La información clínica es solo para el veterinario y el administrador.
        </div>
      )}

      {clinico && (
        <>
          {exito !== '' && (
            <div className="alert alert-success" role="status">
              {exito}
            </div>
          )}
          {registrando ? (
            <FormularioAtencion
              mascota={mascota}
              citas={citasDelPaciente}
              onEnviar={guardarAtencion}
              onCancelar={() => {
                setRegistrando(false)
                setErrorAtencion('')
              }}
              errorGeneral={errorAtencion}
            />
          ) : (
            <div className="mb-4">
              <Boton
                onClick={() => {
                  setExito('')
                  setRegistrando(true)
                }}
              >
                Registrar atención
              </Boton>
            </div>
          )}
          {errorHistorial !== '' && (
            <div className="alert alert-danger" role="alert">
              {errorHistorial}
            </div>
          )}
          {historial === null && errorHistorial === '' ? <p role="status">Cargando historial...</p> : null}
          {historial !== null && <HistorialClinico historial={historial} />}
        </>
      )}
    </PlantillaAdmin>
  )
}
