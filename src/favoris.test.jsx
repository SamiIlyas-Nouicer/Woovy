import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import PuceSpot from './composants/PuceSpot.jsx'
import { SPOTS } from './donnees/spots.js'
import { basculerFavori, cleSpot, favorisEnTete, lireFavoris, spotLePlusProche, useFavoris } from './favoris.js'

const BASQUES = SPOTS.find(({ spot }) => spot === 'Côte des Basques')

beforeEach(() => {
  localStorage.clear()
})

describe('favoris', () => {
  it('ajoute puis retire un spot, et le retient dans le téléphone', () => {
    expect(lireFavoris(localStorage)).toEqual([])
    expect(basculerFavori(localStorage, BASQUES)).toEqual(['Biarritz|Côte des Basques'])
    expect(lireFavoris(localStorage)).toEqual([cleSpot(BASQUES)])
    expect(basculerFavori(localStorage, BASQUES)).toEqual([])
  })

  it('ignore un contenu illisible ou d’une autre forme', () => {
    localStorage.setItem('woovy.favoris', '{pas du json')
    expect(lireFavoris(localStorage)).toEqual([])
    localStorage.setItem('woovy.favoris', '"texte"')
    expect(lireFavoris(localStorage)).toEqual([])
  })

  it('met les favoris en tête sans changer l’ordre du reste', () => {
    const tries = favorisEnTete(SPOTS, [cleSpot(BASQUES)])
    expect(tries[0]).toBe(BASQUES)
    expect(tries.slice(1)).toEqual(SPOTS.filter((spot) => spot !== BASQUES))
  })

  it('trouve le spot le plus proche d’une position', () => {
    expect(spotLePlusProche(SPOTS, { latitude: 43.48, longitude: -1.56 }).spot).toBe('Côte des Basques')
    expect(spotLePlusProche(SPOTS, { latitude: 50.9, longitude: 1.7 }).ville).toBe('Wissant')
  })

  it('donne à chaque spot une orientation vers le large', () => {
    for (const spot of SPOTS) {
      expect(spot.orientation).toBeGreaterThanOrEqual(0)
      expect(spot.orientation).toBeLessThan(360)
    }
  })
})

describe('useFavoris et la puce du spot', () => {
  function Etoile() {
    const [favoris, basculer] = useFavoris()
    return (
      <button type="button" onClick={() => basculer(BASQUES)}>
        {`${favoris.length} favori(s)`}
      </button>
    )
  }

  it('remonte le favori en tête de la liste des spots, avec une étoile', () => {
    const { unmount } = render(
      <>
        <PuceSpot />
        <Etoile />
      </>,
    )
    const options = () => [...screen.getByLabelText('Spot choisi').options].map((option) => option.textContent)
    expect(options()[0]).toBe('La Gravière — Hossegor')

    fireEvent.click(screen.getByRole('button', { name: '0 favori(s)' }))

    expect(screen.getByRole('button', { name: '1 favori(s)' })).toBeInTheDocument()
    expect(options()[0]).toBe('★ Côte des Basques — Biarritz')
    expect(screen.getByLabelText('Spot choisi')).toHaveDisplayValue('La Gravière — Hossegor')

    unmount()
    act(() => {
      basculerFavori(localStorage, BASQUES)
    })
    expect(lireFavoris(localStorage)).toEqual([])
  })
})
