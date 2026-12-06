// Página: AdminCategorias (ruta "/admin/categorias"). Categorías nuevas y renombrar las existentes.
import { useState } from 'react'
import PlantillaAdmin from '../components/templates/PlantillaAdmin'
import FormularioCategoria from '../components/organisms/FormularioCategoria'
import TablaCategoriasAdmin from '../components/organisms/TablaCategoriasAdmin'
import { useCategorias } from '../context/CategoriasContext'
import { useServicios } from '../context/ServiciosContext'
import { useTituloPagina } from '../hooks/useTituloPagina'
import { resumirCategorias } from '../utils/filtros'

export default function AdminCategorias() {
  const { categorias, crear, renombrar } = useCategorias()
  const { servicios, recargar } = useServicios()
  const [errorNueva, setErrorNueva] = useState('')
  const [version, setVersion] = useState(0)
  useTituloPagina('Categorías (admin)')

  async function agregar(nombre) {
    const resultado = await crear(nombre)
    setErrorNueva(resultado.ok ? '' : resultado.error)
    if (resultado.ok) {
      setVersion(version + 1)
    }
  }

  // El servidor actualiza los servicios de la categoría; aquí solo se vuelve a leer el catálogo
  async function cambiarNombre(nombreActual, nombreNuevo) {
    const resultado = await renombrar(nombreActual, nombreNuevo)
    if (resultado.ok) {
      await recargar()
    }
    return resultado
  }

  return (
    <PlantillaAdmin soloAdministrador>
      <h1 className="h2 text-primary mb-3">Categorías</h1>

      <div className="card card-body shadow-sm mb-4">
        <h2 className="h5">Nueva categoría</h2>
        {/* "key" distinta = React crea un formulario nuevo y limpio */}
        <FormularioCategoria key={version} onEnviar={agregar} errorGeneral={errorNueva} />
      </div>

      <TablaCategoriasAdmin categorias={resumirCategorias(categorias, servicios)} onRenombrar={cambiarNombre} />
    </PlantillaAdmin>
  )
}
