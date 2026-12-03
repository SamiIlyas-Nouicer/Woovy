import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Cases from './Cases.jsx'

const LIBELLES = { otite: 'Otite', gastro: 'Gastro-entérite' }
const proprietes = (autres) => ({
  legende: 'Symptômes',
  nom: 'symptomes',
  codes: ['otite', 'gastro'],
  libelles: LIBELLES,
  onChange: vi.fn(),
  ...autres,
})

describe('Cases', () => {
  it('présente un groupe nommé de cases à cocher', () => {
    render(<Cases {...proprietes({ valeur: ['gastro'] })} />)

    expect(screen.getByRole('group', { name: 'Symptômes' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Otite' })).not.toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Gastro-entérite' })).toBeChecked()
  })

  it('coche et décoche en renvoyant la nouvelle liste', () => {
    const p = proprietes({ valeur: ['gastro'] })
    render(<Cases {...p} />)

    fireEvent.click(screen.getByRole('checkbox', { name: 'Otite' }))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Gastro-entérite' }))

    expect(p.onChange.mock.calls).toEqual([[['gastro', 'otite']], [[]]])
  })

  it('n’accepte qu’un choix en mode unique', () => {
    const p = proprietes({ valeur: 'otite', unique: true })
    render(<Cases {...p} />)

    expect(screen.getByRole('radio', { name: 'Otite' })).toBeChecked()
    fireEvent.click(screen.getByRole('radio', { name: 'Gastro-entérite' }))

    expect(p.onChange).toHaveBeenCalledWith('gastro')
  })

  it('relie le message d’erreur au groupe', () => {
    render(<Cases {...proprietes({ valeur: [], erreur: 'Choix non reconnu.' })} />)

    expect(screen.getByRole('group', { name: 'Symptômes' })).toHaveAccessibleDescription('Choix non reconnu.')
  })
})
