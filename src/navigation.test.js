import { describe, expect, it } from 'vitest'
import { ECRANS, ECRAN_PAR_DEFAUT, ONGLETS, ecranDepuisHash, hashDe } from './navigation.js'

describe('navigation', () => {
  it('garde l’ordre imposé des onglets et ajoute les pages annexes', () => {
    expect(ONGLETS).toEqual(['conditions', 'session', 'carnet', 'materiel', 'surfrider'])
    expect(ECRANS).toEqual([...ONGLETS, 'eau', 'legerete', 'aide'])
  })

  it.each([
    ['#/carnet', 'carnet'],
    ['#carnet', 'carnet'],
    ['#/materiel', 'materiel'],
    ['#/legerete', 'legerete'],
    ['#/aide', 'aide'],
    ['', ECRAN_PAR_DEFAUT],
    ['#/inconnu', ECRAN_PAR_DEFAUT],
    [undefined, ECRAN_PAR_DEFAUT],
  ])('lit le hash %s comme l’écran %s', (hash, ecran) => {
    expect(ecranDepuisHash(hash)).toBe(ecran)
  })

  it('fabrique un hash relisible', () => {
    for (const ecran of ECRANS) {
      expect(ecranDepuisHash(hashDe(ecran))).toBe(ecran)
    }
  })
})
