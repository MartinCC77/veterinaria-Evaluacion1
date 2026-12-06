import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'
import { formatearPrecio } from '../../utils/precios'

// "2026-12-04T10:15:30" -> "2026-12-04 10:15"
function formatearMomento(texto) {
  return texto.replace('T', ' ').slice(0, 16)
}

// Muestra el comprobante que entrega la API: datos de la cita, desglose del precio e historial de estados
export default function ComprobanteDetalle({ comprobante }) {
  const { dueno, mascota, servicio } = comprobante

  return (
    <div className="card card-body shadow-sm">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3">
        <h2 className="h4 mb-0" data-testid="codigo-comprobante">
          {comprobante.codigo}
        </h2>
        <EtiquetaEstadoCita estado={comprobante.estado} />
      </div>
      <p className="text-muted">Emitido el {formatearMomento(comprobante.emitidoEn)}</p>

      <dl className="row">
        <dt className="col-sm-3">Dueño</dt>
        <dd className="col-sm-9">
          {dueno.nombre} - {dueno.correo}
          {dueno.telefono ? ` - ${dueno.telefono}` : ''}
        </dd>
        <dt className="col-sm-3">Mascota</dt>
        <dd className="col-sm-9">
          {mascota.nombre} ({mascota.especie})
        </dd>
        <dt className="col-sm-3">Servicio</dt>
        <dd className="col-sm-9">
          {servicio.nombre} ({servicio.codigo}) - {servicio.categoria}
        </dd>
        <dt className="col-sm-3">Fecha y hora</dt>
        <dd className="col-sm-9">
          {comprobante.fecha} a las {comprobante.hora}
        </dd>
        <dt className="col-sm-3">Motivo</dt>
        <dd className="col-sm-9">{comprobante.motivo}</dd>
      </dl>

      <table className="table table-sm w-auto mb-4">
        <tbody>
          <tr>
            <td>Precio del servicio</td>
            <td className="text-end">{formatearPrecio(comprobante.precioBase)}</td>
          </tr>
          {comprobante.recargoUrgencia > 0 && (
            <tr>
              <td>Recargo por urgencia</td>
              <td className="text-end">{formatearPrecio(comprobante.recargoUrgencia)}</td>
            </tr>
          )}
          <tr className="fw-bold">
            <td>Total</td>
            <td className="text-end" data-testid="total-comprobante">
              {formatearPrecio(comprobante.total)}
            </td>
          </tr>
        </tbody>
      </table>

      <h3 className="h6">Historial de estados</h3>
      <div className="table-responsive">
        <table className="table table-striped table-sm bg-white">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Estado</th>
              <th>Detalle</th>
              <th>Realizado por</th>
            </tr>
          </thead>
          <tbody>
            {comprobante.historial.map((m, indice) => (
              <tr key={indice}>
                <td>{formatearMomento(m.fecha)}</td>
                <td>
                  <EtiquetaEstadoCita estado={m.estado} />
                </td>
                <td>{m.nota}</td>
                <td>{m.por}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
