import { useState } from 'react'
import Boton from '../atoms/Boton'
import EtiquetaEspecie from '../atoms/EtiquetaEspecie'

// onHistorial es opcional: si se indica, cada fila tiene un botón para ver el historial
export default function TablaMascotas({ mascotas, onEditar, onEliminar, onHistorial }) {
  const [pendiente, setPendiente] = useState(null)

  if (mascotas.length === 0) {
    return <p className="text-muted">Aún no hay mascotas registradas.</p>
  }

  function confirmar(mascota) {
    onEliminar(mascota)
    setPendiente(null)
  }

  return (
    <div className="table-responsive">
      <table className="table table-striped align-middle bg-white">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Especie</th>
            <th>Raza</th>
            <th>Sexo</th>
            <th>Nacimiento</th>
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
              <td>{m.sexo ?? '-'}</td>
              <td>{m.fechaNacimiento ?? '-'}</td>
              <td>
                {pendiente === m.id ? (
                  <span className="d-flex flex-wrap gap-2 align-items-center">
                    <span>¿Eliminar a "{m.nombre}"?</span>
                    <Boton variante="danger" onClick={() => confirmar(m)}>
                      Sí, eliminar
                    </Boton>
                    <Boton variante="secondary" onClick={() => setPendiente(null)}>
                      Cancelar
                    </Boton>
                  </span>
                ) : (
                  <span className="d-flex flex-wrap gap-2">
                    <Boton variante="outline-primary" onClick={() => onEditar(m)}>
                      Editar
                    </Boton>
                    {onHistorial && (
                      <Boton variante="outline-secondary" onClick={() => onHistorial(m)}>
                        Historial
                      </Boton>
                    )}
                    <Boton variante="outline-danger" onClick={() => setPendiente(m.id)}>
                      Eliminar
                    </Boton>
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
