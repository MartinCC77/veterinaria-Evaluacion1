import { useState } from 'react'
import CampoFormulario from '../molecules/CampoFormulario'
import Boton from '../atoms/Boton'
import { validarObligatorio } from '../../utils/validaciones'
import { fechaHoy } from '../../utils/filtros'

const VACUNA_VACIA = { nombre: '', fechaAplicacion: '', fechaVencimiento: '' }

// Registro de una atención clínica de una mascota. "citas" son las citas de esa mascota que se
// pueden asociar (opcional). Pensado para usarse también en una tablet: columnas que se apilan.
export default function FormularioAtencion({ mascota, citas = [], onEnviar, onCancelar, errorGeneral = '', hoy = fechaHoy() }) {
  const [valores, setValores] = useState({
    citaId: '',
    motivo: '',
    diagnostico: '',
    tratamiento: '',
    medicamentos: '',
    proximoControl: '',
    pesoKg: '',
    observaciones: '',
  })
  const [vacunas, setVacunas] = useState([])
  const [errores, setErrores] = useState({})

  const cambiar = (campo) => (nuevoValor) => setValores({ ...valores, [campo]: nuevoValor })

  function cambiarVacuna(indice, campo, nuevoValor) {
    setVacunas(vacunas.map((v, i) => (i === indice ? { ...v, [campo]: nuevoValor } : v)))
  }

  function validarPeso(valor) {
    if (valor === '') {
      return ''
    }
    const numero = Number(String(valor).replace(',', '.'))
    return Number.isNaN(numero) || numero <= 0 || numero > 200 ? 'El peso debe estar entre 0 y 200 kg.' : ''
  }

  function manejarEnvio(evento) {
    evento.preventDefault()
    const erroresVacunas = vacunas.map((v) => {
      if (v.nombre.trim() === '') {
        return v.fechaAplicacion !== '' || v.fechaVencimiento !== '' ? 'Indica el nombre de la vacuna.' : ''
      }
      if (v.fechaVencimiento !== '' && v.fechaAplicacion !== '' && v.fechaVencimiento < v.fechaAplicacion) {
        return 'El vencimiento no puede ser anterior a la aplicación.'
      }
      return ''
    })
    const nuevosErrores = {
      motivo: validarObligatorio(valores.motivo, 'El motivo'),
      diagnostico: validarObligatorio(valores.diagnostico, 'El diagnóstico'),
      proximoControl: valores.proximoControl !== '' && valores.proximoControl < hoy ? 'El próximo control no puede ser anterior a hoy.' : '',
      pesoKg: validarPeso(valores.pesoKg),
      vacunas: erroresVacunas,
    }
    setErrores(nuevosErrores)

    const hayError =
      nuevosErrores.motivo !== '' ||
      nuevosErrores.diagnostico !== '' ||
      nuevosErrores.proximoControl !== '' ||
      nuevosErrores.pesoKg !== '' ||
      erroresVacunas.some((m) => m !== '')
    if (hayError) {
      return
    }

    onEnviar({ ...valores, mascotaId: mascota.id, vacunas })
  }

  const opcionesCitas = citas.map((c) => ({ valor: String(c.id), etiqueta: `${c.codigo} · ${c.fecha} ${c.hora} · ${c.servicioNombre}` }))

  return (
    <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm mb-4">
      <h2 className="h5">Registrar atención de {mascota.nombre}</h2>
      {errorGeneral !== '' && (
        <div className="alert alert-danger" role="alert">
          {errorGeneral}
        </div>
      )}
      <div className="row">
        <div className="col-md-6">
          <CampoFormulario id="at-motivo" etiqueta="Motivo de la consulta" valor={valores.motivo} onCambio={cambiar('motivo')} error={errores.motivo} />
        </div>
        <div className="col-md-6">
          <CampoFormulario id="at-cita" etiqueta="Cita asociada (opcional)" tipo="select" valor={valores.citaId} onCambio={cambiar('citaId')} opciones={opcionesCitas} />
        </div>
      </div>
      <CampoFormulario id="at-diagnostico" etiqueta="Diagnóstico" tipo="textarea" valor={valores.diagnostico} onCambio={cambiar('diagnostico')} error={errores.diagnostico} />
      <div className="row">
        <div className="col-md-6">
          <CampoFormulario id="at-tratamiento" etiqueta="Tratamiento (opcional)" tipo="textarea" valor={valores.tratamiento} onCambio={cambiar('tratamiento')} />
        </div>
        <div className="col-md-6">
          <CampoFormulario id="at-medicamentos" etiqueta="Medicamentos (opcional)" tipo="textarea" valor={valores.medicamentos} onCambio={cambiar('medicamentos')} />
        </div>
      </div>
      <div className="row">
        <div className="col-md-6">
          <CampoFormulario id="at-peso" etiqueta="Peso en kg (opcional)" valor={valores.pesoKg} onCambio={cambiar('pesoKg')} error={errores.pesoKg} placeholder="Ej: 12,5" />
        </div>
        <div className="col-md-6">
          <CampoFormulario id="at-control" etiqueta="Próximo control (opcional)" tipo="date" valor={valores.proximoControl} onCambio={cambiar('proximoControl')} error={errores.proximoControl} minimo={hoy} />
        </div>
      </div>
      <CampoFormulario id="at-observaciones" etiqueta="Observaciones (opcional)" tipo="textarea" valor={valores.observaciones} onCambio={cambiar('observaciones')} />

      <h3 className="h6 mt-2">Vacunas aplicadas</h3>
      {vacunas.length === 0 && <p className="text-muted">No se registrarán vacunas en esta atención.</p>}
      {vacunas.map((v, i) => (
        <div key={i} className="border rounded p-3 mb-3">
          <div className="row">
            <div className="col-md-4">
              <CampoFormulario id={`vac-nombre-${i}`} etiqueta={`Vacuna ${i + 1}`} valor={v.nombre} onCambio={(x) => cambiarVacuna(i, 'nombre', x)} error={errores.vacunas?.[i] ?? ''} placeholder="Ej: Antirrábica" />
            </div>
            <div className="col-md-4">
              <CampoFormulario id={`vac-aplicacion-${i}`} etiqueta="Fecha de aplicación (vacío = hoy)" tipo="date" valor={v.fechaAplicacion} onCambio={(x) => cambiarVacuna(i, 'fechaAplicacion', x)} />
            </div>
            <div className="col-md-4">
              <CampoFormulario id={`vac-vencimiento-${i}`} etiqueta="Vencimiento (opcional)" tipo="date" valor={v.fechaVencimiento} onCambio={(x) => cambiarVacuna(i, 'fechaVencimiento', x)} />
            </div>
          </div>
          <Boton variante="outline-danger" onClick={() => setVacunas(vacunas.filter((_, j) => j !== i))}>
            Quitar vacuna {i + 1}
          </Boton>
        </div>
      ))}
      <div className="mb-3">
        <Boton variante="outline-primary" onClick={() => setVacunas([...vacunas, { ...VACUNA_VACIA }])}>
          Agregar vacuna
        </Boton>
      </div>

      <div className="d-flex gap-2">
        <Boton tipo="submit">Guardar atención</Boton>
        {onCancelar && (
          <Boton variante="secondary" onClick={onCancelar}>
            Cancelar
          </Boton>
        )}
      </div>
    </form>
  )
}
