// Solicitud de cita: solo viajan los datos que el servidor necesita.
// El dueño sale de la mascota y el precio lo calcula el servidor.
export function citaRequestDto(formulario) {
  return {
    mascotaId: Number(formulario.mascotaId),
    servicioId: Number(formulario.servicioId),
    fecha: formulario.fecha,
    hora: formulario.hora,
    motivo: formulario.motivo,
    urgencia: Boolean(formulario.urgencia),
  }
}

// Nuevo horario que propone el personal
export function reagendarRequestDto(horario) {
  return { fecha: horario.fecha, hora: horario.hora }
}
