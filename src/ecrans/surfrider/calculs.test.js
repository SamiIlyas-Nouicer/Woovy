import { describe, expect, it } from 'vitest'
import {
  adresseExport,
  cleDuSpot,
  formaterSessions,
  formaterTemps,
  graduations,
  libelleDate,
  libelleMois,
  libelleMoisCourt,
  moisDeLaPeriode,
  rayonCercle,
  serieMensuelle,
} from './calculs.js'

describe('formats', () => {
  it.each([
    [0, '0 min'],
    [45, '45 min'],
    [60, '1 h 00'],
    [185, '3 h 05'],
    [60_000, '1\u202f000 h 00'],
  ])('formaterTemps(%i) → %s', (minutes, attendu) => {
    expect(formaterTemps(minutes)).toBe(attendu)
  })

  it('accorde « session » au nombre', () => {
    expect(formaterSessions(0)).toBe('0 session')
    expect(formaterSessions(1)).toBe('1 session')
    expect(formaterSessions(3)).toBe('3 sessions')
  })

  it('écrit les mois et les dates en français', () => {
    expect(libelleMois('2026-11')).toBe('nov. 2026')
    expect(libelleMoisCourt('2026-02')).toBe('févr.')
    expect(libelleDate('2026-12-03')).toBe('3 décembre 2026')
  })
})

describe('moisDeLaPeriode', () => {
  it('liste les mois, en passant d’une année à l’autre', () => {
    expect(moisDeLaPeriode({ du: '2025-11-15', au: '2026-02-01' })).toEqual([
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ])
  })
})

describe('serieMensuelle', () => {
  const statistiques = {
    periode: { du: '2026-09-01', au: '2026-11-30' },
    par_mois: [{ mois: '2026-11', sessions: 3, minutes: 150 }],
    par_spot_mois: [
      { ville: 'Anglet', spot: 'Les Cavaliers', mois: '2026-09', sessions: 1, minutes: 40 },
      { ville: 'Hossegor', spot: 'La Gravière', mois: '2026-11', sessions: 3, minutes: 150 },
    ],
  }

  it('donne chaque mois de la période, à 0 quand il est vide', () => {
    expect(serieMensuelle(statistiques)).toEqual([
      { mois: '2026-09', minutes: 0, sessions: 0 },
      { mois: '2026-10', minutes: 0, sessions: 0 },
      { mois: '2026-11', minutes: 150, sessions: 3 },
    ])
  })

  it('ne garde que le spot choisi', () => {
    const serie = serieMensuelle(statistiques, cleDuSpot({ ville: 'Anglet', spot: 'Les Cavaliers' }))

    expect(serie.map(({ minutes }) => minutes)).toEqual([40, 0, 0])
  })
})

describe('graduations', () => {
  it.each([
    [0, [0, 15]],
    [50, [0, 15, 30, 45, 60]],
    [100, [0, 30, 60, 90, 120]],
    [1000, [0, 300, 600, 900, 1200]],
  ])('pour un maximum de %i', (maximum, attendu) => {
    expect(graduations(maximum).slice(0, attendu.length)).toEqual(attendu)
  })

  it('reste à cinq graduations au plus tant que le pas le permet', () => {
    expect(graduations(7000)).toHaveLength(4)
  })

  it('utilise le plus grand pas pour un maximum très élevé', () => {
    expect(graduations(300_000)).toEqual([0, 60_000, 120_000, 180_000, 240_000, 300_000])
  })
})

describe('rayonCercle', () => {
  it('va de 6 à 22 pixels selon la racine du temps', () => {
    expect(rayonCercle(0, 100)).toBe(6)
    expect(rayonCercle(25, 100)).toBe(14)
    expect(rayonCercle(100, 100)).toBe(22)
    expect(rayonCercle(10, 0)).toBe(6)
  })
})

describe('adresseExport', () => {
  it('reprend les filtres choisis et saute ceux qui manquent', () => {
    expect(adresseExport({ du: '2026-11-04', ville: 'Biarritz', spot: 'Côte des Basques' })).toBe(
      '/api/export?du=2026-11-04&ville=Biarritz&spot=C%C3%B4te+des+Basques',
    )
    expect(adresseExport({ du: '2026-11-04', ville: undefined, spot: undefined })).toBe('/api/export?du=2026-11-04')
    expect(adresseExport({ du: undefined, ville: undefined, spot: undefined })).toBe('/api/export')
  })
})
