import { useState } from 'react'
import CampoFormulario from '../molecules/CampoFormulario'
import Boton from '../atoms/Boton'
import { fechaHoy } from '../../utils/filtros'
import { periodoReciente, periodoProximo, validarPeriodo } from '../../utils/periodos'

// Elige el período de un reporte. "onConsultar(desde, hasta)" se llama solo si el período es válido.
export default function SelectorPeriodo({ inicial, onConsultar, hoy = fechaHoy() }) {
  const [desde, setDesde] = useState(inicial.desde)
  const [hasta, setHasta] = useState(inicial.hasta)
  const [error, setError] = useState('')

  function consultar(nuevoDesde, nuevoHasta) {
    const mensaje = validarPeriodo(nuevoDesde, nuevoHasta)
    setError(mensaje)
    if (mensaje === '') {
      onConsultar(nuevoDesde, nuevoHasta)
    }
  }

  function atajo(periodo) {
    setDesde(periodo.desde)
    setHasta(periodo.hasta)
    consultar(periodo.desde, periodo.hasta)
  }

  function manejarEnvio(evento) {
    evento.preventDefault()
    consultar(desde, hasta)
  }

  return (
    <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm mb-4">
      <div className="row align-items-end">
        <div className="col-md-4">
          <CampoFormulario id="periodo-desde" etiqueta="Desde" tipo="date" valor={desde} onCambio={setDesde} />
        </div>
        <div className="col-md-4">
          <CampoFormulario id="periodo-hasta" etiqueta="Hasta" tipo="date" valor={hasta} onCambio={setHasta} />
        </div>
        <div className="col-md-4 mb-3">
          <Boton tipo="submit">Consultar</Boton>
        </div>
      </div>
      {error !== '' && (
        <div className="alert alert-danger py-2" role="alert">
          {error}
        </div>
      )}
      <div className="d-flex flex-wrap gap-2">
        <Boton variante="outline-secondary" onClick={() => atajo(periodoReciente(hoy, 7))}>
          Últimos 7 días
        </Boton>
        <Boton variante="outline-secondary" onClick={() => atajo(periodoReciente(hoy, 30))}>
          Últimos 30 días
        </Boton>
        <Boton variante="outline-secondary" onClick={() => atajo(periodoProximo(hoy, 30))}>
          Próximos 30 días
        </Boton>
        <Boton variante="outline-secondary" onClick={() => atajo(periodoReciente(hoy, 90))}>
          Últimos 90 días
        </Boton>
      </div>
    </form>
  )
}
