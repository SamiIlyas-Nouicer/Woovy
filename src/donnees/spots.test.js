import { describe, expect, it } from 'vitest'
import { SPOTS, spotsDe, trouverSpot, villesConnues } from './spots.js'

describe('spots', () => {
  it('donne à chaque spot une ville, un nom et des coordonnées en France', () => {
    for (const spot of SPOTS) {
      expect(spot.ville).not.toBe('')
      expect(spot.spot).not.toBe('')
      expect(spot.latitude).toBeGreaterThan(41)
      expect(spot.latitude).toBeLessThan(52)
      expect(spot.longitude).toBeGreaterThan(-6)
      expect(spot.longitude).toBeLessThan(10)
    }
  })

  it('liste les villes sans doublon', () => {
    const villes = villesConnues()
    expect(villes).toContain('Biarritz')
    expect(new Set(villes).size).toBe(villes.length)
  })

  it('propose les spots de la ville saisie', () => {
    expect(spotsDe('hossegor')).toEqual(['La Gravière', 'La Nord'])
  })

  it.each(['', 'Ville inconnue', undefined])('propose tous les spots, sans doublon, pour la ville « %s »', (ville) => {
    const noms = new Set(SPOTS.map(({ spot }) => spot))

    expect(spotsDe(ville)).toEqual([...noms])
    expect(spotsDe(ville).length).toBeLessThan(SPOTS.length)
  })

  it('retrouve un spot malgré la casse, les accents et les espaces', () => {
    expect(trouverSpot(' HOSSEGOR ', 'la graviere')).toMatchObject({ latitude: 43.672, longitude: -1.444 })
  })

  it('renvoie null pour un spot inconnu', () => {
    expect(trouverSpot('Hossegor', 'Mon spot secret')).toBeNull()
    expect(trouverSpot(undefined, undefined)).toBeNull()
  })
})
