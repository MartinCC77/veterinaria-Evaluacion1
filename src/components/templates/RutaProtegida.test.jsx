import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import RutaProtegida from './RutaProtegida'

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }))
// El diseño general no es lo que se prueba aquí: se reemplaza por un contenedor simple
vi.mock('./LayoutPrincipal', () => ({ default: ({ children }) => <div>{children}</div> }))

import { useAuth } from '../../context/AuthContext'

function mostrar(roles) {
  return render(
    <MemoryRouter initialEntries={['/privada']}>
      <Routes>
        <Route
          path="/privada"
          element={
            <RutaProtegida roles={roles}>
              <p>Contenido privado</p>
            </RutaProtegida>
          }
        />
        <Route path="/login" element={<p>Pantalla de login</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RutaProtegida', () => {
  it('sin sesión redirige al login', () => {
    useAuth.mockReturnValue({ usuario: null })
    mostrar(null)
    expect(screen.getByText('Pantalla de login')).toBeInTheDocument()
  })

  it('con sesión y sin restricción de roles muestra la página', () => {
    useAuth.mockReturnValue({ usuario: { rol: 'dueno' } })
    mostrar(null)
    expect(screen.getByText('Contenido privado')).toBeInTheDocument()
  })

  it('con un rol permitido muestra la página', () => {
    useAuth.mockReturnValue({ usuario: { rol: 'veterinario' } })
    mostrar(['administrador', 'veterinario'])
    expect(screen.getByText('Contenido privado')).toBeInTheDocument()
  })

  it('con un rol no permitido muestra "Acceso restringido"', () => {
    useAuth.mockReturnValue({ usuario: { rol: 'dueno' } })
    mostrar(['administrador'])

    expect(screen.getByText('Acceso restringido')).toBeInTheDocument()
    expect(screen.queryByText('Contenido privado')).not.toBeInTheDocument()
  })
})
