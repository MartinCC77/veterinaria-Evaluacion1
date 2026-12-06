// Texto del vencimiento de una vacuna según los días que le quedan (negativo = ya venció)
export function describirVencimiento(diasRestantes) {
  if (diasRestantes < 0) {
    const dias = -diasRestantes
    return `venció hace ${dias} ${dias === 1 ? 'día' : 'días'}`
  }
  if (diasRestantes === 0) {
    return 'vence hoy'
  }
  return `vence en ${diasRestantes} ${diasRestantes === 1 ? 'día' : 'días'}`
}

// Color de la etiqueta: rojo si ya venció, amarillo si está por vencer
export function colorAviso(estado) {
  return estado === 'vencida' ? 'danger' : 'warning'
}

// La API entrega la fecha de una atención como AAAA-MM-DDTHH:mm:ss: se muestra solo el día
export function soloFecha(fecha) {
  return fecha ? String(fecha).slice(0, 10) : '-'
}
