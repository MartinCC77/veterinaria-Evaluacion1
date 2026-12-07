import { formatearPrecio } from '../../utils/precios'

// Filas que entrega la API en "porServicio": { servicio, categoria, citas, confirmadas, ingresos }
export default function TablaReporteServicios({ filas }) {
  if (filas.length === 0) {
    return <p className="text-muted">No hay solicitudes en este período.</p>
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle bg-white">
        <thead>
          <tr>
            <th>Servicio</th>
            <th>Categoría</th>
            <th>Solicitudes</th>
            <th>Confirmadas</th>
            <th>Ingresos confirmados</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.servicioId}>
              <td>{f.servicio}</td>
              <td>{f.categoria}</td>
              <td>{f.citas}</td>
              <td>{f.confirmadas}</td>
              <td>{formatearPrecio(f.ingresos)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
