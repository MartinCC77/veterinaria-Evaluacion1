// Próximos días con pocas horas libres: { fecha, horasLibres, horasTotales }
export default function TablaDiasCriticos({ filas }) {
  if (filas.length === 0) {
    return <p className="text-muted">Ningún día próximo tiene pocas horas libres.</p>
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle bg-white">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Horas libres</th>
            <th>Situación</th>
          </tr>
        </thead>
        <tbody>
          {filas.map((d) => (
            <tr key={d.fecha}>
              <td>{d.fecha}</td>
              <td>
                {d.horasLibres} de {d.horasTotales}
              </td>
              <td>
                <span className={`badge text-bg-${d.horasLibres === 0 ? 'danger' : 'warning'}`}>
                  {d.horasLibres === 0 ? 'Sin horas libres' : 'Pocas horas libres'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
