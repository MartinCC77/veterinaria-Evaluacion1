// Busca pacientes por nombre de la mascota, del dueño, especie o raza (sin importar mayúsculas)
export function filtrarPacientes(mascotas, texto) {
  const buscado = texto.trim().toLowerCase()
  if (buscado === '') {
    return mascotas
  }
  return mascotas.filter((m) =>
    [m.nombre, m.dueno, m.especie, m.raza].some((campo) => (campo ?? '').toLowerCase().includes(buscado)),
  )
}
