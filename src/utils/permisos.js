// Quién puede qué. Estas funciones solo deciden qué se muestra en pantalla:
// los permisos reales los vuelve a verificar siempre el servidor.

// El personal de la clínica: administrador, recepcionista y veterinario
export function esPersonal(usuario) {
  return usuario?.rol === 'administrador' || usuario?.rol === 'recepcionista' || usuario?.rol === 'veterinario'
}

export function esAdministrador(usuario) {
  return usuario?.rol === 'administrador'
}

// Confirmar, proponer otro horario y cancelar citas
export function gestionaCitas(usuario) {
  return usuario?.rol === 'administrador' || usuario?.rol === 'recepcionista'
}

// Crear y editar las fichas de los pacientes (datos de la mascota y su dueño, sin lo clínico)
export function gestionaFichas(usuario) {
  return usuario?.rol === 'administrador' || usuario?.rol === 'recepcionista'
}

// Ver y registrar información clínica
export function esClinico(usuario) {
  return usuario?.rol === 'administrador' || usuario?.rol === 'veterinario'
}

export function etiquetaRol(rol) {
  const etiquetas = {
    administrador: 'Administrador',
    recepcionista: 'Recepcionista',
    veterinario: 'Veterinario',
    dueno: 'Dueño de mascota',
  }
  return etiquetas[rol] ?? rol
}
