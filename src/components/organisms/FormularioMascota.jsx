import { useState } from 'react'
import CampoFormulario from '../molecules/CampoFormulario'
import Boton from '../atoms/Boton'
import { validarMascota, validarSeleccion } from '../../utils/validaciones'
import { fechaHoy } from '../../utils/filtros'

const ESPECIES = [
  { valor: 'perro', etiqueta: 'Perro' },
  { valor: 'gato', etiqueta: 'Gato' },
  { valor: 'conejo', etiqueta: 'Conejo' },
  { valor: 'ave', etiqueta: 'Ave / Otra' },
]

const SEXOS = [
  { valor: 'macho', etiqueta: 'Macho' },
  { valor: 'hembra', etiqueta: 'Hembra' },
]

// mascota: si viene, el formulario edita esa mascota; si no, registra una nueva
export default function FormularioMascota({ mascota = null, onEnviar, onCancelar, errorGeneral = '', hoy = fechaHoy() }) {
  const editando = mascota !== null
  const [valores, setValores] = useState({
    nombre: mascota?.nombre ?? '',
    especie: mascota?.especie ?? '',
    raza: mascota?.raza ?? '',
    sexo: mascota?.sexo ?? '',
    fechaNacimiento: mascota?.fechaNacimiento ?? '',
    observaciones: mascota?.observaciones ?? '',
  })
  const [errores, setErrores] = useState({})

  const cambiar = (campo) => (nuevoValor) => setValores({ ...valores, [campo]: nuevoValor })

  function manejarEnvio(evento) {
    evento.preventDefault()
    const nuevosErrores = {
      nombre: validarMascota(valores.nombre),
      especie: validarSeleccion(valores.especie, 'la especie'),
      fechaNacimiento: valores.fechaNacimiento > hoy ? 'La fecha de nacimiento no puede ser futura.' : '',
    }
    setErrores(nuevosErrores)

    if (Object.values(nuevosErrores).some((m) => m !== '')) {
      return
    }

    onEnviar({
      nombre: valores.nombre.trim(),
      especie: valores.especie,
      raza: valores.raza.trim(),
      sexo: valores.sexo,
      fechaNacimiento: valores.fechaNacimiento,
      observaciones: valores.observaciones.trim(),
    })
  }

  return (
    <form onSubmit={manejarEnvio} noValidate className="card card-body shadow-sm mb-4">
      <h2 className="h5">{editando ? 'Editar mascota' : 'Registrar mascota'}</h2>
      {errorGeneral !== '' && (
        <div className="alert alert-danger" role="alert">
          {errorGeneral}
        </div>
      )}
      <div className="row">
        <div className="col-md-6">
          <CampoFormulario id="masc-nombre" etiqueta="Nombre" valor={valores.nombre} onCambio={cambiar('nombre')} error={errores.nombre} placeholder="Ej: Cachulo" />
        </div>
        <div className="col-md-6">
          <CampoFormulario id="masc-especie" etiqueta="Especie" tipo="select" valor={valores.especie} onCambio={cambiar('especie')} error={errores.especie} opciones={ESPECIES} />
        </div>
      </div>
      <div className="row">
        <div className="col-md-4">
          <CampoFormulario id="masc-raza" etiqueta="Raza (opcional)" valor={valores.raza} onCambio={cambiar('raza')} />
        </div>
        <div className="col-md-4">
          <CampoFormulario id="masc-sexo" etiqueta="Sexo (opcional)" tipo="select" valor={valores.sexo} onCambio={cambiar('sexo')} opciones={SEXOS} />
        </div>
        <div className="col-md-4">
          <CampoFormulario id="masc-nacimiento" etiqueta="Fecha de nacimiento (opcional)" tipo="date" valor={valores.fechaNacimiento} onCambio={cambiar('fechaNacimiento')} error={errores.fechaNacimiento} />
        </div>
      </div>
      <CampoFormulario id="masc-observaciones" etiqueta="Observaciones (opcional)" tipo="textarea" valor={valores.observaciones} onCambio={cambiar('observaciones')} placeholder="Alergias, carácter, cuidados especiales..." />
      <div className="d-flex gap-2">
        <Boton tipo="submit">{editando ? 'Guardar cambios' : 'Registrar mascota'}</Boton>
        {onCancelar && (
          <Boton variante="secondary" onClick={onCancelar}>
            Cancelar
          </Boton>
        )}
      </div>
    </form>
  )
}
