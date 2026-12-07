// Fechas en formato AAAA-MM-DD. Se trabaja con la fecha local para no correr un día por la zona horaria.
function aTexto(fecha) {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

function aFecha(texto) {
  const [anio, mes, dia] = texto.split('-').map(Number)
  return new Date(anio, mes - 1, dia)
}

export function sumarDias(texto, dias) {
  const fecha = aFecha(texto)
  fecha.setDate(fecha.getDate() + dias)
  return aTexto(fecha)
}

// Los últimos "dias" días hasta hoy (el período que la API usa por defecto es de 30)
export function periodoReciente(hoy, dias = 30) {
  return { desde: sumarDias(hoy, -dias), hasta: hoy }
}

// Desde hoy hasta dentro de "dias" días (para ver las citas que vienen)
export function periodoProximo(hoy, dias = 30) {
  return { desde: hoy, hasta: sumarDias(hoy, dias) }
}

// Un período que mira hacia atrás y hacia adelante. Las solicitudes de cita se cuentan por la fecha
// de la cita, así que el período por defecto incluye también las citas que aún no ocurren.
export function periodoAlrededor(hoy, atras = 30, adelante = 30) {
  return { desde: sumarDias(hoy, -atras), hasta: sumarDias(hoy, adelante) }
}

// Mismas reglas que la API: ambas fechas, en orden y con un máximo de un año
export function validarPeriodo(desde, hasta) {
  if (desde === '' || hasta === '') {
    return 'Indica la fecha de inicio y la de término.'
  }
  if (desde > hasta) {
    return 'La fecha de inicio no puede ser posterior a la de término.'
  }
  const limite = aFecha(desde)
  limite.setFullYear(limite.getFullYear() + 1)
  if (aFecha(hasta) > limite) {
    return 'El período no puede superar un año.'
  }
  return ''
}
