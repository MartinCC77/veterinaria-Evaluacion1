// Página: AdminPacientes (ruta "/admin/pacientes"). Lista de pacientes para todo el personal.
// La recepción crea y edita fichas (datos de la mascota y su dueño); el veterinario abre la ficha clínica.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import FormularioMascota from '../components/organisms/FormularioMascota'
import TablaPacientes from '../components/organisms/TablaPacientes'
import Boton from '../components/atoms/Boton'
import { useMascotas } from '../context/MascotasContext'
import { useClinico } from '../context/ClinicoContext'
import { useAuth } from '../context/AuthContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { gestionaFichas, esClinico } from '../utils/permisos'
import { filtrarPacientes } from '../utils/pacientes'

export default function AdminPacientes() {
  const navigate = useNavigate()
  const { usuario } = useAuth()
  const { mascotas, cargando, crear, actualizar } = useMascotas()
  const { cargarDuenos } = useClinico()
  const [busqueda, setBusqueda] = useState('')
  // null = sin formulario, 'nueva' = ficha nueva, o la mascota que se está editando
  const [modo, setModo] = useState(null)
  const [duenos, setDuenos] = useState([])
  const [error, setError] = useState('')
  useTituloPagina('Pacientes')

  async function abrirNueva() {
    setError('')
    const resultado = await cargarDuenos()
    if (!resultado.ok) {
      setError(resultado.error)
      return
    }
    setDuenos(resultado.datos)
    setModo('nueva')
  }

  async function guardar(datos) {
    const resultado = modo === 'nueva' ? await crear(datos) : await actualizar(modo.id, datos)
    if (!resultado.ok) {
      setError(resultado.error)
      return
    }
    setError('')
    setModo(null)
  }

  const visibles = filtrarPacientes(mascotas, busqueda)

  return (
    <PlantillaAdmin>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h1 className="h2 text-primary mb-0">Pacientes</h1>
        {gestionaFichas(usuario) && modo === null && <Boton onClick={abrirNueva}>Nueva ficha</Boton>}
      </div>

      {modo !== null && (
        <FormularioMascota
          key={modo === 'nueva' ? 'nueva' : modo.id}
          mascota={modo === 'nueva' ? null : modo}
          duenos={modo === 'nueva' ? duenos : null}
          onEnviar={guardar}
          onCancelar={() => {
            setModo(null)
            setError('')
          }}
          errorGeneral={error}
        />
      )}

      {modo === null && error !== '' && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="busqueda-pacientes" className="form-label fw-semibold">
          Buscar paciente
        </label>
        <input
          id="busqueda-pacientes"
          className="form-control"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Nombre de la mascota, del dueño, especie o raza"
        />
      </div>

      {cargando ? (
        <p role="status">Cargando pacientes...</p>
      ) : (
        <TablaPacientes
          mascotas={visibles}
          onFicha={esClinico(usuario) ? (m) => navigate(`/admin/pacientes/${m.id}`) : undefined}
          onEditar={gestionaFichas(usuario) ? (m) => setModo(m) : undefined}
        />
      )}
    </PlantillaAdmin>
  )
}
