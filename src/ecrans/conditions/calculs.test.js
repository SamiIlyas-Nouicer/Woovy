import { describe, expect, it } from 'vitest'
import { SPOTS } from '../../donnees/spots.js'
import { lireMemoire } from '../ma-session/formulaire.js'
import {
  carteMaree,
  cartesConditions,
  formaterHeure,
  formaterMesure,
  pointCardinal,
  preparerSession,
  prochainExtreme,
  spotDeDepart,
  tendanceMer,
  texteMeteo,
} from './calculs.js'

const niveaux = (...valeurs) =>
  valeurs.map((niveau, rang) => ({ heure: `2026-12-04T${String(rang).padStart(2, '0')}:00`, niveau_mer_m: niveau }))

function stockageDeTest(depart = {}) {
  const donnees = new Map(Object.entries(depart))
  return {
    getItem: (cle) => donnees.get(cle) ?? null,
    setItem: (cle, valeur) => donnees.set(cle, valeur),
  }
}

describe('pointCardinal', () => {
  it('donne le point cardinal sur 16 secteurs', () => {
    expect(pointCardinal(0)).toBe('N')
    expect(pointCardinal(299)).toBe('ONO')
    expect(pointCardinal(96)).toBe('E')
    expect(pointCardinal(354)).toBe('N')
    expect(pointCardinal(-90)).toBe('O')
    expect(pointCardinal(202.5)).toBe('SSO')
  })

  it('renvoie null sans direction', () => {
    expect(pointCardinal(null)).toBeNull()
    expect(pointCardinal(undefined)).toBeNull()
  })
})

describe('formaterMesure', () => {
  it('écrit le nombre à la française avec son unité', () => {
    expect(formaterMesure(1.5, 'm')).toBe('1,5 m')
    expect(formaterMesure(11.25, 's', 0)).toBe('11 s')
    expect(formaterMesure(0, '°C')).toBe('0 °C')
  })

  it('signale une mesure absente', () => {
    expect(formaterMesure(null, 'm')).toBe('Non disponible')
  })
})

describe('formaterHeure', () => {
  it('écrit « 14 h » et « 8 h »', () => {
    expect(formaterHeure('2026-12-04T14:00')).toBe('14 h')
    expect(formaterHeure('2026-12-04T08:00')).toBe('8 h')
  })
})

describe('texteMeteo', () => {
  it('traduit les codes météo par famille', () => {
    expect(texteMeteo(0)).toBe('Ciel dégagé')
    expect(texteMeteo(3)).toBe('Couvert')
    expect(texteMeteo(63)).toBe('Pluie')
    expect(texteMeteo(81)).toBe('Averses')
    expect(texteMeteo(95)).toBe('Orage')
  })

  it('signale un code inconnu ou absent', () => {
    expect(texteMeteo(42)).toBe('Non disponible')
    expect(texteMeteo(null)).toBe('Non disponible')
  })
})

describe('tendanceMer', () => {
  it('compare l’heure en cours et la suivante', () => {
    expect(tendanceMer(niveaux(0.2, 0.6))).toBe('monte')
    expect(tendanceMer(niveaux(0.6, 0.23))).toBe('descend')
    expect(tendanceMer(niveaux(1.2, 1.22))).toBe('etale')
  })

  it('renvoie null sans assez de données', () => {
    expect(tendanceMer([])).toBeNull()
    expect(tendanceMer(niveaux(0.5))).toBeNull()
    expect(tendanceMer(niveaux(null, 0.5))).toBeNull()
  })
})

describe('prochainExtreme', () => {
  it('trouve la prochaine pleine mer', () => {
    expect(prochainExtreme(niveaux(0.1, 0.8, 1.4, 1.1))).toEqual({ type: 'haute', heure: '2026-12-04T02:00' })
  })

  it('trouve la prochaine basse mer', () => {
    expect(prochainExtreme(niveaux(0.6, 0.23, -0.31, -0.9, -0.5))).toEqual({ type: 'basse', heure: '2026-12-04T03:00' })
  })

  it('ignore les trous et renvoie null sans extrême', () => {
    expect(prochainExtreme(niveaux(0.1, null, 1.4, 1.1))).toBeNull()
    expect(prochainExtreme(niveaux(0.1, 0.2, 0.3))).toBeNull()
    expect(prochainExtreme([])).toBeNull()
  })
})

describe('spotDeDepart', () => {
  it('reprend le spot de la dernière session', () => {
    const stockage = stockageDeTest({ 'woovy.surfeur': JSON.stringify({ pseudo: 'lea', ville: 'biarritz', spot: 'grande plage' }) })
    expect(spotDeDepart(stockage)).toMatchObject({ ville: 'Biarritz', spot: 'Grande Plage' })
  })

  it('prend le premier spot sinon', () => {
    expect(spotDeDepart(stockageDeTest())).toBe(SPOTS[0])
  })
})

describe('preparerSession', () => {
  it('retient le spot choisi en gardant le pseudo et l’activité', () => {
    const stockage = stockageDeTest({ 'woovy.surfeur': JSON.stringify({ pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord', activite: 'nage' }) })

    preparerSession(stockage, { ville: 'Plomeur', spot: 'La Torche', latitude: 47.838 })

    expect(lireMemoire(stockage)).toEqual({ pseudo: 'lea', ville: 'Plomeur', spot: 'La Torche', activite: 'nage' })
  })
})

describe('cartesConditions', () => {
  const ACTUEL = {
    heure: '2026-12-04T00:00',
    vagues_m: 1.52,
    vagues_direction: 299,
    vagues_periode_s: 11.3,
    houle_m: 1.5,
    houle_direction: 299,
    houle_periode_s: 9.4,
    eau_c: 15.1,
    niveau_mer_m: 0.6,
    air_c: 7.4,
    vent_noeuds: 7.1,
    vent_direction: 119,
    rafales_noeuds: 7.6,
    code_meteo: 0,
  }

  it('décrit hauteur, période, vent et eau, chacune avec son icône', () => {
    expect(cartesConditions({ actuel: ACTUEL })).toEqual([
      { titre: 'Hauteur', icone: 'conditions', valeur: '1,5 m', details: ['Vagues : 1,5 m'] },
      { titre: 'Période', icone: 'horloge', valeur: '9 s', details: ['Houle : ONO (299°)'] },
      { titre: 'Vent', icone: 'vent', valeur: '7 nœuds', details: ['Rafales : 8 nœuds', 'Direction : ESE (119°)'] },
      { titre: 'Eau', icone: 'thermometre', valeur: '15,1 °C', details: ['Air : 7,4 °C', 'Ciel dégagé'] },
    ])
  })

  it('reste lisible quand des mesures manquent', () => {
    const vide = Object.fromEntries(Object.keys(ACTUEL).map((cle) => [cle, null]))

    expect(cartesConditions({ actuel: vide })[1].details[0]).toBe('Houle : Non disponible')
    expect(carteMaree([vide])).toMatchObject({ valeur: 'Non disponible', details: [expect.stringContaining('Estimation')] })
  })

  it('annonce la marée et son prochain extrême', () => {
    expect(carteMaree(niveaux(0.1, 0.8, 1.4, 1.1))).toMatchObject({ valeur: 'Marée montante', details: ['Pleine mer vers 2 h', expect.any(String)] })
    expect(carteMaree(niveaux(0.6, 0.23, -0.31, -0.9, -0.5)).details[0]).toBe('Basse mer vers 3 h')
  })
})
