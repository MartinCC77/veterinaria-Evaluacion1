import { describirVencimiento, colorAviso } from '../../utils/vacunas'

// Vista del personal: vacunas por vencer o vencidas de todos los pacientes, con el contacto del dueño
export default function TablaAvisosVacunas({ avisos }) {
  if (avisos.length === 0) {
    return <p className="text-muted">No hay vacunas por vencer en este período.</p>
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle bg-white">
        <thead>
          <tr>
            <th>Paciente</th>
            <th>Dueño</th>
            <th>Correo</th>
            <th>Vacuna</th>
            <th>Vencimiento</th>
            <th>Estado</th>
          </tr>
        </thead>
        <tbody>
          {avisos.map((a) => (
            <tr key={a.vacunaId}>
              <td>{a.mascota}</td>
              <td>{a.dueno}</td>
              <td>{a.duenoCorreo}</td>
              <td>{a.vacuna}</td>
              <td>{a.fechaVencimiento}</td>
              <td>
                <span className={`badge text-bg-${colorAviso(a.estado)}`}>{describirVencimiento(a.diasRestantes)}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
