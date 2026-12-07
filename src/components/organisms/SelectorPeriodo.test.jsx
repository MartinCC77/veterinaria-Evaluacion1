import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import SelectorPeriodo from './SelectorPeriodo'

const inicial = { desde: '2026-11-06', hasta: '2026-12-06' }

describe('SelectorPeriodo', () => {
  it('consulta con el período mostrado', async () => {
    const onConsultar = vi.fn()
    render(<SelectorPeriodo inicial={inicial} onConsultar={onConsultar} hoy="2026-12-06" />)

    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))

    expect(onConsultar).toHaveBeenCalledWith('2026-11-06', '2026-12-06')
  })

  it('no consulta si las fechas están invertidas y muestra el error', async () => {
    const onConsultar = vi.fn()
    render(<SelectorPeriodo inicial={{ desde: '2026-12-06', hasta: '2026-11-06' }} onConsultar={onConsultar} hoy="2026-12-06" />)

    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))

    expect(screen.getByRole('alert')).toHaveTextContent(/no puede ser posterior/i)
    expect(onConsultar).not.toHaveBeenCalled()
  })

  it('no consulta si el período supera un año', async () => {
    const onConsultar = vi.fn()
    render(<SelectorPeriodo inicial={{ desde: '2025-01-01', hasta: '2026-12-06' }} onConsultar={onConsultar} hoy="2026-12-06" />)

    await userEvent.click(screen.getByRole('button', { name: 'Consultar' }))

    expect(screen.getByRole('alert')).toHaveTextContent('El período no puede superar un año.')
    expect(onConsultar).not.toHaveBeenCalled()
  })

  it('el atajo "Próximos 30 días" consulta desde hoy hacia adelante', async () => {
    const onConsultar = vi.fn()
    render(<SelectorPeriodo inicial={inicial} onConsultar={onConsultar} hoy="2026-12-06" />)

    await userEvent.click(screen.getByRole('button', { name: 'Próximos 30 días' }))

    expect(onConsultar).toHaveBeenCalledWith('2026-12-06', '2027-01-05')
  })

  it('el atajo de 7 días consulta de inmediato', async () => {
    const onConsultar = vi.fn()
    render(<SelectorPeriodo inicial={inicial} onConsultar={onConsultar} hoy="2026-12-06" />)

    await userEvent.click(screen.getByRole('button', { name: 'Últimos 7 días' }))

    expect(onConsultar).toHaveBeenCalledWith('2026-11-29', '2026-12-06')
  })
})
