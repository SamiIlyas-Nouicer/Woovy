import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import Icone from './composants/Icone.jsx'
import PuceSpot from './composants/PuceSpot.jsx'
import { SPOTS } from './donnees/spots.js'
import { lireMemoire } from './ecrans/ma-session/formulaire.js'
import { CLE_OUVERTURE } from './ouverture.js'
import { choisirSpot, ecouterSpot } from './spot-choisi.js'

afterEach(() => {
  globalThis.location.hash = ''
  localStorage.clear()
})

describe('spot choisi', () => {
  it('retient le spot sans perdre le pseudo et prévient les écrans, jusqu’à l’arrêt de l’écoute', () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord', activite: 'nage' }))
    const suivre = vi.fn()
    const arreter = ecouterSpot(suivre)

    choisirSpot(localStorage, SPOTS[5])

    expect(suivre).toHaveBeenCalledWith(SPOTS[5])
    expect(lireMemoire(localStorage)).toEqual({ pseudo: 'lea', ville: 'Biarritz', spot: 'Côte des Basques', activite: 'nage' })

    arreter()
    choisirSpot(localStorage, SPOTS[0])
    expect(suivre).toHaveBeenCalledTimes(1)
  })

  it('la puce part du dernier spot et suit un choix fait ailleurs', () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ ville: 'Plomeur', spot: 'La Torche' }))
    render(<PuceSpot />)
    const puce = screen.getByLabelText('Spot choisi')
    expect(puce).toHaveDisplayValue('La Torche — Plomeur')

    fireEvent.change(puce, { target: { value: '5' } })
    expect(puce).toHaveDisplayValue('Côte des Basques — Biarritz')

    act(() => choisirSpot(localStorage, SPOTS[0]))
    expect(puce).toHaveDisplayValue('La Gravière — Hossegor')
  })

  it('l’en-tête montre le logo et la puce sur Ma session, et remplit le lieu du formulaire', async () => {
    localStorage.setItem(CLE_OUVERTURE, 'vue')
    const { container } = render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'Note ta session' })
    expect(container.querySelector('.entete-nom img')).toHaveAttribute('alt', '')

    fireEvent.change(screen.getByLabelText('Spot choisi'), { target: { value: '5' } })

    expect(screen.getByLabelText('Ville')).toHaveValue('Biarritz')
    expect(screen.getByLabelText('Spot')).toHaveValue('Côte des Basques')
  })

  it('cache la puce hors de Conditions, Ma session et Mon carnet', async () => {
    localStorage.setItem(CLE_OUVERTURE, 'vue')
    globalThis.location.hash = '#/aide'
    render(<App />)
    await screen.findByRole('heading', { level: 1, name: 'Besoin d’aide ?' })

    expect(screen.queryByLabelText('Spot choisi')).not.toBeInTheDocument()
  })
})

describe('Icone', () => {
  it('dessine une icône décorative à la taille demandée', () => {
    const { container } = render(<Icone nom="lieu" taille={18} />)
    const svg = container.querySelector('svg')

    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(svg).toHaveAttribute('width', '18')
    expect(svg.querySelectorAll('path')).toHaveLength(2)
  })
})
