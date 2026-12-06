import Boton from '../atoms/Boton'
import EtiquetaEspecie from '../atoms/EtiquetaEspecie'

// Pacientes de la clínica. "onFicha" abre la ficha clínica (solo clínicos); "onEditar" edita los datos
// de la ficha (solo quien gestiona fichas). Cada botón aparece únicamente si se entrega su función.
export default function TablaPacientes({ mascotas, onFicha, onEditar }) {
  if (mascotas.length === 0) {
    return <p className="text-muted">No hay pacientes que coincidan con la búsqueda.</p>
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle bg-white">
        <thead>
          <tr>
            <th>Paciente</th>
            <th>Especie</th>
            <th>Raza</th>
            <th>Dueño</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {mascotas.map((m) => (
            <tr key={m.id}>
              <td>{m.nombre}</td>
              <td>
                <EtiquetaEspecie especie={m.especie} />
              </td>
              <td>{m.raza ?? '-'}</td>
              <td>{m.dueno}</td>
              <td>
                <span className="d-flex flex-wrap gap-2">
                  {onFicha && (
                    <Boton variante="outline-primary" onClick={() => onFicha(m)}>
                      Ficha clínica
                    </Boton>
                  )}
                  {onEditar && (
                    <Boton variante="outline-secondary" onClick={() => onEditar(m)}>
                      Editar datos
                    </Boton>
                  )}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
