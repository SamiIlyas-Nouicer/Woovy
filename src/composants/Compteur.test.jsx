import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import Compteur from './Compteur.jsx'

const afficher = (autres) => {
  const onChange = vi.fn()
  render(<Compteur libelle="Baigneurs" nom="baigneurs" maximum={9999} onChange={onChange} {...autres} />)
  return onChange
}

describe('Compteur', () => {
  it('affiche la valeur dans un champ numérique nommé', () => {
    afficher({ valeur: 3 })

    expect(screen.getByRole('spinbutton', { name: 'Baigneurs' })).toHaveValue(3)
  })

  it('augmente et diminue d’un', () => {
    const onChange = afficher({ valeur: 3 })

    fireEvent.click(screen.getByRole('button', { name: 'Augmenter : Baigneurs' }))
    fireEvent.click(screen.getByRole('button', { name: 'Diminuer : Baigneurs' }))

    expect(onChange.mock.calls).toEqual([[4], [2]])
  })

  it('ne descend pas sous zéro', () => {
    const onChange = afficher({ valeur: 0 })

    fireEvent.click(screen.getByRole('button', { name: 'Diminuer : Baigneurs' }))

    expect(onChange).toHaveBeenCalledWith(0)
  })

  it('transmet une saisie au clavier telle quelle', () => {
    const onChange = afficher({ valeur: 0 })

    fireEvent.change(screen.getByRole('spinbutton', { name: 'Baigneurs' }), { target: { value: '25' } })

    expect(onChange).toHaveBeenCalledWith('25')
  })

  it('signale une erreur sur le champ', () => {
    afficher({ valeur: 3, erreur: 'Nombre entier positif attendu.' })

    const champ = screen.getByRole('spinbutton', { name: 'Baigneurs' })
    expect(champ).toHaveAttribute('aria-invalid', 'true')
    expect(champ).toHaveAccessibleDescription('Nombre entier positif attendu.')
  })
})
