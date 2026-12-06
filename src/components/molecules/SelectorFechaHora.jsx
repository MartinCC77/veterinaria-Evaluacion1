import CampoFormulario from './CampoFormulario'

const HORARIOS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30']

// horas: las horas que se pueden elegir (por ejemplo, solo las libres). Si no se indica, son todas las de atención.
// ayudaHora: un texto corto bajo el campo de hora (por ejemplo, "Elige primero una fecha").
export default function SelectorFechaHora({
  fecha,
  hora,
  onCambioFecha,
  onCambioHora,
  errorFecha = '',
  errorHora = '',
  fechaMinima,
  horas = HORARIOS,
  ayudaHora = '',
}) {
  const opciones = horas.map((h) => ({ valor: h, etiqueta: h }))

  return (
    <div className="row">
      <div className="col-md-6">
        <CampoFormulario id="fecha" etiqueta="Fecha" tipo="date" valor={fecha} onCambio={onCambioFecha} error={errorFecha} minimo={fechaMinima} />
      </div>
      <div className="col-md-6">
        <CampoFormulario id="hora" etiqueta="Hora" tipo="select" valor={hora} onCambio={onCambioHora} error={errorHora} opciones={opciones} />
        {ayudaHora !== '' && (
          <p className="form-text mt-n2" data-testid="ayuda-hora">
            {ayudaHora}
          </p>
        )}
      </div>
    </div>
  )
}
