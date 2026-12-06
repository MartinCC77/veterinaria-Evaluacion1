// Cuerpo que exige la API para crear o renombrar una categoría
export function categoriaRequestDto(nombre, descripcion = null) {
  return {
    nombre: nombre.trim(),
    descripcion: descripcion && descripcion.trim() !== '' ? descripcion.trim() : null,
  }
}
