import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MaSession from '../MaSession.jsx'
import Recapitulatif from './Recapitulatif.jsx'

const recap = () => within(screen.getByRole('complementary', { name: 'Ta session en cours' }))

describe('Récapitulatif de la session en cours', () => {
  it('montre le spot, la durée, la qualité de l’eau et un aperçu de la carte', () => {
    render(<Recapitulatif valeurs={{ ville: 'Biarritz', spot: 'Côte des Basques', pollutions: ['mousse', 'dechets'] }} duree={90} />)

    expect(recap().getByText('Côte des Basques — Biarritz')).toBeInTheDocument()
    expect(recap().getByText('90 min')).toBeInTheDocument()
    expect(recap().getByText('Mousse, Déchets')).toBeInTheDocument()
    const apercu = document.querySelector('.apercu-carte')
    expect(apercu).toHaveAttribute('aria-hidden', 'true')
    expect(apercu).toHaveTextContent(/Je surfe à.*Côte des Basques.*90 min dans l’eau.*Je prends soin de l’eau avec Woovy/)
  })

  it('le dit quand rien n’est encore choisi', () => {
    render(<Recapitulatif valeurs={{ ville: '', spot: '', pollutions: [] }} duree={null} />)

    const lignes = [...document.querySelectorAll('.recapitulatif dd')].map((ligne) => ligne.textContent)
    expect(lignes).toEqual(['Spot à choisir', 'Durée à choisir', 'Rien à signaler'])
  })
})

describe('Ma session : ordre de la maquette', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('range « Raconte ta session » derrière « Dicter ma session », et suit la saisie dans le récapitulatif', () => {
    render(<MaSession />)

    const dicter = screen.getByText('Dicter ma session')
    expect(dicter.tagName).toBe('SUMMARY')
    expect(dicter.parentElement).not.toHaveAttribute('open')
    expect(within(dicter.parentElement).getByRole('heading', { name: 'Raconte ta session', hidden: true })).toBeInTheDocument()

    const ordre = [...document.querySelectorAll('.session-formulaire legend, .session-formulaire summary, .session-formulaire button[type="submit"]')].map((element) => element.textContent)
    expect(ordre.indexOf('Dicter ma session')).toBeLessThan(ordre.indexOf('Plus de détails (facultatif)'))
    expect(ordre.at(-1)).toBe('Enregistrer ma session')

    fireEvent.click(screen.getByLabelText('Mousse'))
    expect(recap().getByText('Mousse')).toBeInTheDocument()
  })
})
