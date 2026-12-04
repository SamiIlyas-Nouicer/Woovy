// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { decalerJours, lundiDe } from '../../partage/semaine.js'
import { calculerStatistiques } from './statistiques.js'

const PERIODE = { du: '2026-01-01', au: '2026-12-04', ville: null }

function session(champs) {
  return {
    pseudo: 'lea',
    ville: 'Hossegor',
    spot: 'La Gravière',
    latitude: 43.672,
    longitude: -1.444,
    date_session: '2026-11-20',
    duree_minutes: 60,
    produits: [],
    pollutions: [],
    baigneurs: 0,
    pratiquants_nautiques: 0,
    bateaux_peche: 0,
    bateaux_loisir: 0,
    bateaux_voile: 0,
    ...champs,
  }
}

describe('calculerStatistiques', () => {
  it('renvoie des compteurs à 0 et des listes vides sans session', () => {
    expect(calculerStatistiques([], PERIODE)).toEqual({
      periode: { du: '2026-01-01', au: '2026-12-04' },
      total_sessions: 0,
      surfeurs: 0,
      duree_totale_minutes: 0,
      duree_moyenne_minutes: 0,
      signalements: 0,
      sessions_avec_symptomes: 0,
      par_mois: [],
      par_semaine: [],
      par_spot: [],
      par_spot_mois: [],
      produits: [],
      pollutions: [],
      frequentation_moyenne: {
        baigneurs: 0,
        pratiquants_nautiques: 0,
        bateaux_peche: 0,
        bateaux_loisir: 0,
        bateaux_voile: 0,
      },
    })
  })

  it('cumule le temps d’exposition par mois, par spot, et par spot et par mois', () => {
    const resultat = calculerStatistiques(
      [
        session({ date_session: '2026-10-02', duree_minutes: 30 }),
        session({ date_session: '2026-11-20', duree_minutes: 90, pseudo: 'tom' }),
        session({ date_session: '2026-11-21', duree_minutes: 45, ville: 'Anglet', spot: 'Les Cavaliers', latitude: null, longitude: null }),
        session({ date_session: '2026-11-22', duree_minutes: 15, ville: 'Anglet', spot: 'Les Cavaliers', latitude: 43.526, longitude: -1.53 }),
      ],
      PERIODE,
    )

    expect(resultat).toMatchObject({
      total_sessions: 4,
      surfeurs: 2,
      duree_totale_minutes: 180,
      duree_moyenne_minutes: 45,
    })
    expect(resultat.par_mois).toEqual([
      { mois: '2026-10', sessions: 1, minutes: 30 },
      { mois: '2026-11', sessions: 3, minutes: 150 },
    ])
    expect(resultat.par_spot).toEqual([
      { ville: 'Hossegor', spot: 'La Gravière', latitude: 43.672, longitude: -1.444, sessions: 2, minutes: 120 },
      { ville: 'Anglet', spot: 'Les Cavaliers', latitude: 43.526, longitude: -1.53, sessions: 2, minutes: 60 },
    ])
    expect(resultat.par_spot_mois).toEqual([
      { ville: 'Anglet', spot: 'Les Cavaliers', mois: '2026-11', sessions: 2, minutes: 60 },
      { ville: 'Hossegor', spot: 'La Gravière', mois: '2026-10', sessions: 1, minutes: 30 },
      { ville: 'Hossegor', spot: 'La Gravière', mois: '2026-11', sessions: 1, minutes: 90 },
    ])
  })

  it('laisse la position d’un spot à null quand aucune session ne la donne', () => {
    const [spot] = calculerStatistiques([session({ latitude: null, longitude: null })], PERIODE).par_spot

    expect(spot).toMatchObject({ latitude: null, longitude: null })
  })

  it('trie les spots à égalité par ordre alphabétique', () => {
    const noms = calculerStatistiques(
      [session({ ville: 'Biarritz', spot: 'Grande Plage' }), session({ ville: 'Anglet', spot: 'Les Cavaliers' })],
      PERIODE,
    ).par_spot.map(({ ville }) => ville)

    expect(noms).toEqual(['Anglet', 'Biarritz'])
  })

  it('compte les produits et les pollutions, et fait les moyennes de fréquentation', () => {
    const resultat = calculerStatistiques(
      [
        session({ produits: ['creme_solaire', 'cigarette'], pollutions: ['dechets'], baigneurs: 10, bateaux_voile: 1 }),
        session({ produits: ['creme_solaire'], pollutions: ['mousse', 'dechets'], baigneurs: 3 }),
        session({ baigneurs: 2 }),
      ],
      PERIODE,
    )

    expect(resultat.produits).toEqual([
      { code: 'creme_solaire', sessions: 2 },
      { code: 'cigarette', sessions: 1 },
    ])
    expect(resultat.pollutions).toEqual([
      { code: 'dechets', sessions: 2 },
      { code: 'mousse', sessions: 1 },
    ])
    expect(resultat.frequentation_moyenne).toMatchObject({ baigneurs: 5, bateaux_voile: 0.3 })
  })

  it('départage à l’ordre alphabétique les codes à égalité de sessions', () => {
    const resultat = calculerStatistiques(
      [session({ produits: ['parfum_deodorant', 'creme_solaire'], pollutions: ['odeur', 'algues'] })],
      PERIODE,
    )

    expect(resultat.produits.map(({ code }) => code)).toEqual(['creme_solaire', 'parfum_deodorant'])
    expect(resultat.pollutions.map(({ code }) => code)).toEqual(['algues', 'odeur'])
  })

  it('trie les mois par ordre chronologique quelle que soit l’arrivée des sessions', () => {
    const resultat = calculerStatistiques(
      [
        session({ date_session: '2026-10-05' }),
        session({ date_session: '2026-12-01' }),
        session({ date_session: '2026-09-10' }),
      ],
      PERIODE,
    )

    expect(resultat.par_mois.map(({ mois }) => mois)).toEqual(['2026-09', '2026-10', '2026-12'])
  })

  it('compte par semaine (du lundi au dimanche), les signalements et les sessions avec symptômes', () => {
    const statistiques = calculerStatistiques(
      [
        session({ date_session: '2026-12-03', duree_minutes: 90, pollutions: ['mousse'], symptomes: ['otite'] }),
        session({ date_session: '2026-11-30', duree_minutes: 30, pollutions: ['dechets', 'odeur'], symptomes: [] }),
        session({ date_session: '2026-11-29', symptomes: ['gastro', 'otite'] }),
      ],
      PERIODE,
    )

    expect(statistiques.par_semaine).toEqual([
      { semaine: '2026-11-23', sessions: 1, minutes: 60 },
      { semaine: '2026-11-30', sessions: 2, minutes: 120 },
    ])
    expect(statistiques.signalements).toBe(2)
    expect(statistiques.sessions_avec_symptomes).toBe(2)
  })

  it('ramène une date au lundi de sa semaine', () => {
    expect(lundiDe('2026-12-03')).toBe('2026-11-30')
    expect(lundiDe('2026-11-30')).toBe('2026-11-30')
    expect(lundiDe('2026-12-06')).toBe('2026-11-30')
    expect(lundiDe('2027-01-01')).toBe('2026-12-28')
    expect(decalerJours('2026-12-03', -7)).toBe('2026-11-26')
    expect(decalerJours('2026-12-31', 1)).toBe('2027-01-01')
  })
})
