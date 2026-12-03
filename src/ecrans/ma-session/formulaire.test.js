import { describe, expect, it, vi } from 'vitest'
import {
  ajusterCompteur,
  avecCoordonnees,
  basculerChoix,
  ecrireMemoire,
  lireMemoire,
  valeursInitiales,
} from './formulaire.js'

const VIDE = { pseudo: '', ville: '', spot: '', activite: 'surf' }

const fauxStockage = (contenu = {}) => ({
  getItem: vi.fn((cle) => contenu[cle] ?? null),
  setItem: vi.fn((cle, valeur) => {
    contenu[cle] = valeur
  }),
})

describe('mémoire du surfeur', () => {
  it('est vide au premier passage', () => {
    expect(lireMemoire(fauxStockage())).toEqual(VIDE)
  })

  it('retrouve ce qui a été écrit, et rien d’autre', () => {
    const stockage = fauxStockage()

    ecrireMemoire(stockage, { pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord', activite: 'paddle', observations: 'privé' })

    expect(lireMemoire(stockage)).toEqual({ pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord', activite: 'paddle' })
  })

  it('complète une mémoire partielle', () => {
    const stockage = fauxStockage({ 'woovy.surfeur': '{"pseudo":"lea"}' })

    expect(lireMemoire(stockage)).toEqual({ ...VIDE, pseudo: 'lea' })
  })

  it('ignore un contenu illisible', () => {
    expect(lireMemoire(fauxStockage({ 'woovy.surfeur': '{cassé' }))).toEqual(VIDE)
  })

  it('ignore une activité inconnue', () => {
    const stockage = fauxStockage({ 'woovy.surfeur': '{"pseudo":"lea","activite":"luge"}' })

    expect(lireMemoire(stockage)).toEqual({ ...VIDE, pseudo: 'lea' })
  })

  it('continue quand le stockage est refusé', () => {
    const stockage = {
      setItem: () => {
        throw new Error('quota')
      },
    }

    expect(() => ecrireMemoire(stockage, { pseudo: 'lea', ville: 'a', spot: 'b' })).not.toThrow()
  })
})

describe('valeursInitiales', () => {
  const memoire = { pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord', activite: 'bodyboard' }

  it('préremplit une session qui se termine maintenant, à l’heure de Paris', () => {
    // 3 décembre 2026, 10 h 30 à Paris.
    const valeurs = valeursInitiales(new Date('2026-12-03T09:30:00Z'), memoire)

    expect(valeurs).toEqual({
      pseudo: 'lea',
      ville: 'Hossegor',
      spot: 'La Nord',
      date_session: '2026-12-03',
      heure_debut: '09:30',
      heure_fin: '10:30',
      activite: 'bodyboard',
      baigneurs: 0,
      pratiquants_nautiques: 0,
      bateaux_peche: 0,
      bateaux_loisir: 0,
      bateaux_voile: 0,
      produits: [],
      produit_autre: '',
      pollutions: [],
      symptomes: [],
      observations: '',
    })
  })

  it('date la session du jour où elle a commencé, juste après minuit', () => {
    // 4 décembre 2026, 00 h 20 à Paris.
    const valeurs = valeursInitiales(new Date('2026-12-03T23:20:00Z'), memoire)

    expect(valeurs).toMatchObject({ date_session: '2026-12-03', heure_debut: '23:20', heure_fin: '00:20' })
  })

  it('choisit le surf sans mémoire', () => {
    expect(valeursInitiales(new Date(), { pseudo: '', ville: '', spot: '' }).activite).toBe('surf')
  })
})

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

describe('avecCoordonnees', () => {
  it('ajoute les coordonnées d’un spot connu', () => {
    expect(avecCoordonnees({ ville: 'Hossegor', spot: 'La Nord' })).toEqual({
      ville: 'Hossegor',
      spot: 'La Nord',
      latitude: 43.678,
      longitude: -1.446,
    })
  })

  it('laisse les coordonnées vides pour un spot inconnu', () => {
    expect(avecCoordonnees({ ville: 'Ailleurs', spot: 'Secret' })).toMatchObject({ latitude: null, longitude: null })
  })
})
