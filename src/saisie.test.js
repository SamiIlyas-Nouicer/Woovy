import { describe, expect, it } from 'vitest'
import { ajusterCompteur, basculerChoix } from './saisie.js'

describe('basculerChoix', () => {
  it('coche un code absent, à la suite des autres', () => {
    expect(basculerChoix(['dechets'], 'mousse')).toEqual(['dechets', 'mousse'])
  })

  it('décoche un code présent', () => {
    expect(basculerChoix(['dechets', 'mousse'], 'dechets')).toEqual(['mousse'])
  })

  it('ne modifie pas la liste reçue', () => {
    const liste = ['otite']
    basculerChoix(liste, 'gastro')
    expect(liste).toEqual(['otite'])
  })
})

describe('ajusterCompteur', () => {
  it.each([
    [0, 1, 1],
    [4, -1, 3],
    ['7', 1, 8],
    [0, -1, 0],
    [999, 1, 999],
    ['', 1, 1],
    ['abc', 1, 1],
    ['2.5', -1, 0],
  ])('%j avec un pas de %i donne %i (maximum 999)', (valeur, pas, attendu) => {
    expect(ajusterCompteur(valeur, pas, 999)).toBe(attendu)
  })
})
