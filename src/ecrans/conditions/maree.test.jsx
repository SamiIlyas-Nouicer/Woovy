import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CourbeMaree from './CourbeMaree.jsx'
import { courbeMaree, extremesMaree, prochainesMarees } from './maree.js'

const niveaux = (...valeurs) =>
  valeurs.map((niveau, rang) => ({ heure: `2026-12-04T${String(rang).padStart(2, '0')}:00`, niveau_mer_m: niveau }))

// Monte jusqu'à 2 h, descend jusqu'à 5 h, remonte.
const JOURNEE = niveaux(0, 1, 2, 1, 0, -1, 0, 1)

describe('extremesMaree', () => {
  it('trouve les pleines et basses mers dans l’ordre', () => {
    expect(extremesMaree(JOURNEE)).toEqual([
      { type: 'haute', heure: '2026-12-04T02:00', rang: 2 },
      { type: 'basse', heure: '2026-12-04T05:00', rang: 5 },
    ])
  })

  it('ignore les trous et s’arrête à 24 heures', () => {
    expect(extremesMaree(niveaux(0, null, 2, 1))).toEqual([])
    const longue = niveaux(...Array.from({ length: 30 }, (_, rang) => (rang === 27 ? 5 : rang / 100)))
    expect(extremesMaree(longue)).toEqual([])
  })
})

describe('courbeMaree', () => {
  it('trace le niveau de gauche à droite, pleine mer en haut et basse mer en bas', () => {
    const courbe = courbeMaree(JOURNEE, { largeur: 240, hauteur: 100, marge: 10 })

    expect(courbe.trace.startsWith('M0 63.3 L10 36.7 L20 10')).toBe(true)
    expect(courbe.aire.endsWith('L70 100 L0 100 Z')).toBe(true)
    expect(courbe.maintenant).toEqual({ x: 0, y: 63.3 })
    expect(courbe.reperes).toEqual([
      { type: 'haute', heure: '2026-12-04T02:00', x: 20, y: 10 },
      { type: 'basse', heure: '2026-12-04T05:00', x: 50, y: 90 },
    ])
  })

  it('reste tracée sur une mer plate et renonce sans assez de niveaux', () => {
    expect(courbeMaree(niveaux(1, 1, 1)).trace).toBe('M0 96 L13.3 96 L26.7 96')
    expect(courbeMaree(niveaux(1, null))).toBeNull()
    expect(courbeMaree([])).toBeNull()
  })
})

describe('prochainesMarees', () => {
  it('donne l’heure de la prochaine pleine mer et de la prochaine basse mer', () => {
    expect(prochainesMarees(JOURNEE)).toEqual({ haute: '2026-12-04T02:00', basse: '2026-12-04T05:00' })
    expect(prochainesMarees(niveaux(0, 1))).toEqual({ haute: null, basse: null })
  })
})

describe('CourbeMaree', () => {
  it('dessine la courbe et annonce la pleine et la basse mer, sans coefficient', () => {
    const { container } = render(<CourbeMaree heures={JOURNEE} />)

    expect(screen.getByRole('heading', { level: 2, name: 'Courbe des marées' })).toBeInTheDocument()
    expect(screen.getByText('Marée montante')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Niveau de la mer sur les prochaines 24 heures' })).toBeInTheDocument()
    expect(container.querySelectorAll('circle.maree-repere')).toHaveLength(2)
    expect(screen.getByText('Pleine mer').nextSibling).toHaveTextContent('vers 2 h')
    expect(screen.getByText('Basse mer').nextSibling).toHaveTextContent('vers 5 h')
    expect(screen.getByText(/Ce n’est pas un annuaire officiel/)).toBeInTheDocument()
    expect(container).not.toHaveTextContent(/coeff/i)
  })

  it('reste lisible sans niveau de mer', () => {
    render(<CourbeMaree heures={niveaux(null)} />)

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getAllByText('Non disponible')).toHaveLength(3)
  })
})
