import { useState } from 'react'
import CampoFormulario from '../molecules/CampoFormulario'
import SelectorFechaHora from '../molecules/SelectorFechaHora'
import Boton from '../atoms/Boton'
import { calcularPrecioCita, formatearPrecio, obtenerPrecioVigente } from '../../utils/precios'
import { validarSeleccion, validarMotivo, validarFecha } from '../../utils/validaciones'
import { fechaHoy } from '../../utils/filtros'

// mascotas: las mascotas que se pueden elegir. horas: las horas de la fecha elegida con su disponibilidad
// ({ hora, libre }); si no llegan, se muestran todas. onCambioFecha avisa a la página para consultarlas.
export default function FormularioSolicitudCita({
  servicios,
  mascotas,
  servicioInicial = '',
  horas = null,
  cargandoHoras = false,
  onCambioFecha,
  onEnviar,
  onRegistrarMascota,
  hoy = fechaHoy(),
  mostrarDueno = false,
}) {
  const [valores, setValores] = useState({
    mascotaId: '',
    servicioId: String(servicioInicial),
    fecha: '',
    hora: '',
    motivo: '',
    urgencia: false,
  })
  const [errores, setErrores] = useState({})

  const cambiar = (campo) => (nuevoValor) => setValores({ ...valores, [campo]: nuevoValor })

  // Al cambiar la fecha se limpia la hora (las horas libres dependen del día) y se avisa a la página
  function cambiarFecha(nuevaFecha) {
    setValores({ ...valores, fecha: nuevaFecha, hora: '' })
    if (onCambioFecha) {
      onCambioFecha(nuevaFecha)
    }
  }

  const servicio = servicios.find((s) => String(s.id) === valores.servicioId)
  const admiteUrgencia = servicio?.categoria === 'Consulta'
  const precioFinal = servicio ? calcularPrecioCita(obtenerPrecioVigente(servicio), admiteUrgencia && valores.urgencia) : 0

  if (mascotas.length === 0) {
    return (
      <div className="alert alert-info" role="status">
        <p className="mb-2">Para pedir una hora primero debes registrar a tu mascota.</p>
        {onRegistrarMascota && <Boton onClick={onRegistrarMascota}>Registrar mi mascota</Boton>}
      </div>
    )
  }

  const horasLibres = horas === null ? undefined : horas.filter((h) => h.libre).map((h) => h.hora)

  let ayudaHora = ''
  if (valores.fecha === '') {
    ayudaHora = 'Elige primero una fecha para ver las horas libres.'
  } else if (cargandoHoras) {
    ayudaHora = 'Consultando las horas libres...'
  } else if (horasLibres !== undefined && horasLibres.length === 0) {
    ayudaHora = 'No quedan horas libres ese día. Prueba con otra fecha.'
  }

  function validar() {
    return {
      mascotaId: validarSeleccion(valores.mascotaId, 'una mascota'),
      servicioId: validarSeleccion(valores.servicioId, 'un servicio'),
      fecha: validarFecha(valores.fecha, hoy),
      hora: validarSeleccion(valores.hora, 'una hora'),
      motivo: validarMotivo(valores.motivo),
    }
  }

  function manejarEnvio(evento) {
    evento.preventDefault()
    const nuevosErrores = validar()
    setErrores(nuevosErrores)

    if (Object.values(nuevosErrores).some((mensaje) => mensaje !== '')) {
      return
    }

    onEnviar({
      mascotaId: Number(valores.mascotaId),
      servicioId: servicio.id,
      servicioNombre: servicio.nombre,
      fecha: valores.fecha,
      hora: valores.hora,
      motivo: valores.motivo.trim(),
      urgencia: admiteUrgencia && valores.urgencia,
      precioFinal,
    })
  }

  const opcionesMascota = mascotas.map((m) => ({
    valor: String(m.id),
    etiqueta: mostrarDueno ? `${m.nombre} (${m.especie}) - ${m.dueno}` : `${m.nombre} (${m.especie})`,
  }))
  const opcionesServicio = servicios.map((s) => ({ valor: String(s.id), etiqueta: s.nombre }))

  return (
    <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm">
      <CampoFormulario id="mascotaId" etiqueta="Mascota" tipo="select" valor={valores.mascotaId} onCambio={cambiar('mascotaId')} error={errores.mascotaId} opciones={opcionesMascota} />

      <CampoFormulario id="servicioId" etiqueta="Servicio" tipo="select" valor={valores.servicioId} onCambio={cambiar('servicioId')} error={errores.servicioId} opciones={opcionesServicio} />

      <SelectorFechaHora
        fecha={valores.fecha}
        hora={valores.hora}
        onCambioFecha={cambiarFecha}
        onCambioHora={cambiar('hora')}
        errorFecha={errores.fecha}
        errorHora={errores.hora}
        fechaMinima={hoy}
        horas={horasLibres}
        ayudaHora={ayudaHora}
      />

      <CampoFormulario id="motivo" etiqueta="Motivo de la consulta" tipo="textarea" valor={valores.motivo} onCambio={cambiar('motivo')} error={errores.motivo} placeholder="Describa brevemente el motivo de la atención" />

      {admiteUrgencia && (
        <div className="form-check mb-3">
          <input
            id="urgencia"
            type="checkbox"
            className="form-check-input"
            checked={valores.urgencia}
            onChange={(e) => cambiar('urgencia')(e.target.checked)}
          />
          <label htmlFor="urgencia" className="form-check-label">
            Es una urgencia fuera de horario (suma $10.000)
          </label>
        </div>
      )}

      {servicio && (
        <p className="fw-bold" data-testid="precio-final">
          Precio estimado: {formatearPrecio(precioFinal)}
        </p>
      )}

      <Boton tipo="submit" bloque>
        Reservar cita
      </Boton>
    </form>
  )
}
