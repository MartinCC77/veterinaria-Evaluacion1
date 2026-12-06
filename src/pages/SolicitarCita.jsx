import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import LayoutPrincipal from '../components/templates/LayoutPrincipal'
import FormularioSolicitudCita from '../components/organisms/FormularioSolicitudCita'
import { useServicios } from '../context/ServiciosContext'
import { useCitas } from '../context/CitasContext'
import { useMascotas } from '../context/MascotasContext'
import { useAuth } from '../context/AuthContext'
import { consultarDisponibilidad } from '../services/disponibilidadService'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { esPersonal } from '../utils/permisos'

export default function SolicitarCita() {
  const navigate = useNavigate()
  const params = useParams()
  const { servicios } = useServicios()
  const { crear } = useCitas()
  const { mascotas, cargando } = useMascotas()
  const { usuario } = useAuth()
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [horas, setHoras] = useState(null)
  const [cargandoHoras, setCargandoHoras] = useState(false)
  useTituloPagina('Solicitar cita')

  const existe = servicios.some((s) => String(s.id) === params.servicioId)

  // Consulta a la API qué horas siguen libres en la fecha elegida
  async function consultarHoras(fecha) {
    if (fecha === '') {
      setHoras(null)
      return
    }
    setCargandoHoras(true)
    try {
      const disponibilidad = await consultarDisponibilidad(fecha)
      setHoras(disponibilidad.horas)
    } catch {
      setHoras(null)
    } finally {
      setCargandoHoras(false)
    }
  }

  async function guardarCita(datos) {
    setError('')
    setEnviando(true)
    const resultado = await crear(datos)
    setEnviando(false)
    if (!resultado.ok) {
      setError(resultado.error)
      // Si otra persona ocupó la hora mientras tanto, se actualizan las horas libres
      await consultarHoras(datos.fecha)
      return
    }
    navigate(`/cita-confirmada/${resultado.datos.id}`)
  }

  return (
    <LayoutPrincipal>
      <h1 className="h2 text-primary">Solicitar cita médica</h1>
      <p>Elige a tu mascota, el servicio y una hora libre para reservar su atención.</p>
      {error !== '' && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {enviando && (
        <p className="text-muted" role="status">
          Enviando solicitud...
        </p>
      )}
      {cargando ? (
        <p role="status">Cargando tus mascotas...</p>
      ) : (
        <FormularioSolicitudCita
          servicios={servicios}
          mascotas={mascotas}
          servicioInicial={existe ? params.servicioId : ''}
          horas={horas}
          cargandoHoras={cargandoHoras}
          onCambioFecha={consultarHoras}
          onEnviar={guardarCita}
          onRegistrarMascota={() => navigate('/mis-mascotas')}
          mostrarDueno={esPersonal(usuario)}
        />
      )}
    </LayoutPrincipal>
  )
}
