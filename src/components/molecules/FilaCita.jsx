import EtiquetaEstadoCita from '../atoms/EtiquetaEstadoCita'
import EtiquetaEspecie from '../atoms/EtiquetaEspecie'
import Boton from '../atoms/Boton'

// onVerComprobante es opcional: si se indica, la fila muestra el botón del comprobante
export default function FilaCita({ cita, onVerComprobante }) {
  return (
    <tr>
      <td>{cita.fecha}</td>
      <td>{cita.hora}</td>
      <td>{cita.mascota}</td>
      <td>
        <EtiquetaEspecie especie={cita.especie} />
      </td>
      <td>{cita.servicioNombre}</td>
      <td>
        <EtiquetaEstadoCita estado={cita.estado} />
      </td>
      {onVerComprobante && (
        <td>
          <Boton variante="outline-secondary" onClick={() => onVerComprobante(cita)}>
            Comprobante
          </Boton>
        </td>
      )}
    </tr>
  )
}
