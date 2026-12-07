// Servicios críticos que entrega la API: { servicioId, servicio, categoria, citasPendientes }
export default function TablaCriticos({ filas }) {
  if (filas.length === 0) {
    return <p className="text-muted">No hay servicios críticos en este momento.</p>
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle bg-white">
        <thead>
          <tr>
            <th>Servicio</th>
            <th>Categoría</th>
            <th>Solicitudes pendientes</th>
            <th>Situación</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((f) => (
            <tr key={f.servicioId}>
              <td>{f.servicio}</td>
              <td>{f.categoria}</td>
              <td>{f.citasPendientes}</td>
              <td>
                <span className="badge text-bg-danger">Crítico</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
