import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ListaCategorias from './ListaCategorias'

describe('ListaCategorias', () => {
  it('muestra una tarjeta por categoría y avisa cuál se quiere ver', async () => {
    const onVer = vi.fn()
    render(
      <ListaCategorias
        categorias={[
          { nombre: 'Consulta', cantidad: 2 },
          { nombre: 'Prevención', cantidad: 1 },
        ]}
        onVer={onVer}
      />,
    )

    expect(screen.getByText('Consulta')).toBeInTheDocument()
    expect(screen.getByText('Prevención')).toBeInTheDocument()

    await userEvent.click(screen.getAllByRole('button')[1])
    expect(onVer).toHaveBeenCalledWith('Prevención')
  })
})
