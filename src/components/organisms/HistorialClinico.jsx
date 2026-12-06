import { soloFecha } from '../../utils/vacunas'
import { fechaHoy } from '../../utils/filtros'

// Historial clínico de una mascota: atenciones (de la más reciente a la más antigua) y vacunas
export default function HistorialClinico({ historial, hoy = fechaHoy() }) {
  const { atenciones, vacunas } = historial

  return (
    <div>
      <section className="mb-4">
        <h2 className="h5">Atenciones</h2>
        {atenciones.length === 0 ? (
          <p className="text-muted">Aún no hay atenciones registradas.</p>
        ) : (
          atenciones.map((a) => (
            <article key={a.id} className="card card-body shadow-sm mb-3">
              <div className="d-flex flex-wrap justify-content-between">
                <h3 className="h6 mb-1">{a.motivo}</h3>
                <small className="text-muted">
                  {soloFecha(a.fecha)} · {a.veterinario}
                  {a.citaCodigo ? ` · cita ${a.citaCodigo}` : ''}
                </small>
              </div>
              <p className="mb-1">
                <strong>Diagnóstico:</strong> {a.diagnostico}
              </p>
              {a.tratamiento && (
                <p className="mb-1">
                  <strong>Tratamiento:</strong> {a.tratamiento}
                </p>
              )}
              {a.medicamentos && (
                <p className="mb-1">
                  <strong>Medicamentos:</strong> {a.medicamentos}
                </p>
              )}
              {a.pesoKg !== null && a.pesoKg !== undefined && (
                <p className="mb-1">
                  <strong>Peso:</strong> {a.pesoKg} kg
                </p>
              )}
              {a.proximoControl && (
                <p className="mb-1">
                  <strong>Próximo control:</strong> {a.proximoControl}
                </p>
              )}
              {a.observaciones && (
                <p className="mb-0 text-muted">
                  <strong>Observaciones:</strong> {a.observaciones}
                </p>
              )}
            </article>
          ))
        )}
      </section>

      <section>
        <h2 className="h5">Vacunas</h2>
        {vacunas.length === 0 ? (
          <p className="text-muted">Aún no hay vacunas registradas.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped align-middle bg-white">
              <thead>
                <tr>
                  <th>Vacuna</th>
                  <th>Aplicación</th>
                  <th>Vencimiento</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {vacunas.map((v) => (
                  <tr key={v.id}>
                    <td>{v.nombre}</td>
                    <td>{v.fechaAplicacion}</td>
                    <td>{v.fechaVencimiento ?? '-'}</td>
                    <td>
                      {v.fechaVencimiento === null || v.fechaVencimiento === undefined ? (
                        <span className="badge text-bg-secondary">Sin vencimiento</span>
                      ) : v.fechaVencimiento < hoy ? (
                        <span className="badge text-bg-danger">Vencida</span>
                      ) : (
                        <span className="badge text-bg-success">Vigente</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
