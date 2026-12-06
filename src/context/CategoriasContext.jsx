import { createContext, useContext, useEffect, useState } from 'react'
import * as categoriaService from '../services/categoriaService'
import { categoriaRequestDto } from '../dto/categoria.dto'
import { obtenerMensajeError } from '../utils/errores'

const CategoriasContext = createContext(null)

export function CategoriasProvider({ children }) {
  // "detalle" guarda lo que devuelve la API (con id y cantidad de servicios).
  // "categorias" es la lista de nombres, que es lo que usan las pantallas.
  const [detalle, setDetalle] = useState([])

  async function recargar() {
    try {
      setDetalle(await categoriaService.listarCategorias())
    } catch {
      // Sin conexión: se mantiene la lista que ya estaba
    }
  }

  useEffect(() => {
    recargar()
  }, [])

  // Ejecuta una operación de la API, recarga la lista y devuelve { ok } o { ok: false, error }
  async function ejecutar(operacion) {
    try {
      await operacion()
      await recargar()
      return { ok: true }
    } catch (error) {
      return { ok: false, error: obtenerMensajeError(error) }
    }
  }

  function crear(nombre) {
    return ejecutar(() => categoriaService.crearCategoria(categoriaRequestDto(nombre)))
  }

  // Al renombrar, los servicios de la categoría la siguen solos: en la base están ligados por id
  function renombrar(nombreActual, nombreNuevo) {
    const categoria = detalle.find((c) => c.nombre === nombreActual)
    if (!categoria) {
      return Promise.resolve({ ok: false, error: 'La categoría no existe.' })
    }
    return ejecutar(() =>
      categoriaService.actualizarCategoria(categoria.id, categoriaRequestDto(nombreNuevo, categoria.descripcion)),
    )
  }

  const categorias = detalle.map((c) => c.nombre)

  return (
    <CategoriasContext.Provider value={{ categorias, detalle, recargar, crear, renombrar }}>
      {children}
    </CategoriasContext.Provider>
  )
}

export function useCategorias() {
  const contexto = useContext(CategoriasContext)
  if (!contexto) {
    throw new Error('useCategorias debe usarse dentro de un CategoriasProvider')
  }
  return contexto
}
