import { describe, expect, it } from 'vitest'
import { CATALOGUE, groupesVitrine, trouverProduit } from '../../../partage/produits.js'
import { carteProduit, imagesDe, produitDeDepart } from './vitrine.js'

const GROUPES = groupesVitrine(CATALOGUE)

describe('vitrine', () => {
  it('prépare la carte d’un produit de démonstration sans photo', () => {
    expect(carteProduit(CATALOGUE[3])).toMatchObject({
      id: 'creme-solaire-demo',
      image: null,
      famille: 'Soins',
      nature: 'crème solaire',
      logo: undefined,
      demonstration: true,
      remise: null,
      gabarit: 'simple',
    })
    expect(carteProduit(CATALOGUE[0]).demonstration).toBe(false)
  })

  it('ne garde que les vraies photos', () => {
    expect(imagesDe(CATALOGUE[2], 0)).toEqual([])
    expect(imagesDe(CATALOGUE[1], 0).length).toBeGreaterThan(1)
  })

  it.each([
    ['#/materiel?produit=velo-gravel-grvl-af', 'velo-gravel-grvl-af'],
    ['#/materiel?produit=inconnu', 'combinaison-surf-demo'],
    ['#/materiel', 'combinaison-surf-demo'],
    ['', 'combinaison-surf-demo'],
  ])('part du produit de l’adresse %j → %j', (hash, attendu) => {
    expect(produitDeDepart(hash, GROUPES, trouverProduit)).toBe(attendu)
  })
})
