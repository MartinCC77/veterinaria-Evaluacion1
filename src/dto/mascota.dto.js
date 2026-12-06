// Cuerpo que exige la API para registrar o modificar una mascota.
// Los campos opcionales vacíos viajan como texto vacío (la API los guarda como "sin dato").
export function mascotaRequestDto(formulario) {
  const dto = {
    nombre: formulario.nombre.trim(),
    especie: formulario.especie,
    raza: (formulario.raza ?? '').trim(),
    sexo: formulario.sexo ?? '',
    fechaNacimiento: formulario.fechaNacimiento ?? '',
    observaciones: (formulario.observaciones ?? '').trim(),
  }
  // Solo el personal indica el dueño al registrar la mascota de un cliente
  if (formulario.duenoId) {
    dto.duenoId = Number(formulario.duenoId)
  }
  return dto
}
