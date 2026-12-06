// Una vacuna aplicada. Las fechas vacías no viajan: la API entiende "hoy" y "sin aviso de vencimiento".
export function vacunaRequestDto(formulario) {
  const dto = { nombre: formulario.nombre.trim() }
  if (formulario.mascotaId) {
    dto.mascotaId = Number(formulario.mascotaId)
  }
  if (formulario.fechaAplicacion) {
    dto.fechaAplicacion = formulario.fechaAplicacion
  }
  if (formulario.fechaVencimiento) {
    dto.fechaVencimiento = formulario.fechaVencimiento
  }
  return dto
}

// Cuerpo de POST /atenciones. Se descartan las filas de vacuna sin nombre.
export function atencionRequestDto(formulario) {
  const dto = {
    mascotaId: Number(formulario.mascotaId),
    motivo: formulario.motivo.trim(),
    diagnostico: formulario.diagnostico.trim(),
    tratamiento: (formulario.tratamiento ?? '').trim(),
    medicamentos: (formulario.medicamentos ?? '').trim(),
    observaciones: (formulario.observaciones ?? '').trim(),
    vacunas: (formulario.vacunas ?? []).filter((v) => v.nombre.trim() !== '').map(vacunaRequestDto),
  }
  if (formulario.citaId) {
    dto.citaId = Number(formulario.citaId)
  }
  if (formulario.proximoControl) {
    dto.proximoControl = formulario.proximoControl
  }
  if (formulario.pesoKg !== '' && formulario.pesoKg !== null && formulario.pesoKg !== undefined) {
    dto.pesoKg = Number(String(formulario.pesoKg).replace(',', '.'))
  }
  return dto
}
