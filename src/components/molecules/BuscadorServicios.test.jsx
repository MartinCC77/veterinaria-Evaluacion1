import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BuscadorServicios from './BuscadorServicios'

describe('BuscadorServicios', () => {
  it('avisa lo que se escribe y la categoría elegida', async () => {
    const onTexto = vi.fn()
    const onCategoria = vi.fn()
    render(
      <BuscadorServicios texto="" onCambioTexto={onTexto} categoria="" onCambioCategoria={onCategoria} categorias={['Consulta', 'Prevención']} />,
    )

    await userEvent.type(screen.getByPlaceholderText('Buscar servicio por nombre'), 'v')
    await userEvent.selectOptions(screen.getByRole('combobox'), 'Prevención')

    expect(onTexto).toHaveBeenCalledWith('v')
    expect(onCategoria).toHaveBeenCalledWith('Prevención')
  })

  it('ofrece "Todas las categorías" y una opción por categoría', () => {
    render(<BuscadorServicios texto="" onCambioTexto={() => {}} categoria="" onCambioCategoria={() => {}} categorias={['Consulta', 'Prevención']} />)
    expect(screen.getByRole('option', { name: 'Todas las categorías' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Consulta' })).toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Prevención' })).toBeInTheDocument()
  })
})
