import { describe, expect, it } from 'vitest'
import { adresseExportSurfeur, reperesCarnet, bilanCarnet, libelleCodes, libelleHoraires, periodeDuBilan } from './calculs.js'

const session = (date, minutes, ville = 'Hossegor', spot = 'La Nord') => ({
  date_session: date,
  duree_minutes: minutes,
  ville,
  spot,
})

describe('periodeDuBilan', () => {
  it.each([
    ['2026-12-04', '2026-01-01'],
    ['2026-03-15', '2025-04-01'],
    ['2026-01-31', '2025-02-01'],
  ])('finit le %s et commence le %s', (aujourdhui, du) => {
    expect(periodeDuBilan(aujourdhui)).toEqual({ du, au: aujourdhui })
  })
})

describe('bilanCarnet', () => {
  it('est vide sans session', () => {
    expect(bilanCarnet([], '2026-12-04')).toEqual({
      periode: { du: '2026-01-01', au: '2026-12-04' },
      total_sessions: 0,
      duree_totale_minutes: 0,
      par_mois: [],
      par_spot: [],
      par_spot_mois: [],
    })
  })

  it('cumule les sessions par mois, par spot et par spot et mois', () => {
    const bilan = bilanCarnet(
      [
        session('2026-12-01', 90),
        session('2026-11-20', 60),
        session('2026-11-02', 30),
        session('2026-11-10', 45, 'Biarritz', 'Grande Plage'),
      ],
      '2026-12-04',
    )

    expect(bilan.total_sessions).toBe(4)
    expect(bilan.duree_totale_minutes).toBe(225)
    expect(bilan.par_mois).toEqual([
      { mois: '2026-11', sessions: 3, minutes: 135 },
      { mois: '2026-12', sessions: 1, minutes: 90 },
    ])
    expect(bilan.par_spot).toEqual([
      { ville: 'Hossegor', spot: 'La Nord', sessions: 3, minutes: 180 },
      { ville: 'Biarritz', spot: 'Grande Plage', sessions: 1, minutes: 45 },
    ])
    expect(bilan.par_spot_mois).toContainEqual({ ville: 'Hossegor', spot: 'La Nord', mois: '2026-11', sessions: 2, minutes: 90 })
    expect(bilan.par_spot_mois).toHaveLength(3)
  })

  it('trie les mois par ordre chronologique quelle que soit l’arrivée des sessions', () => {
    const bilan = bilanCarnet(
      [session('2026-10-05', 30), session('2026-12-01', 60), session('2026-09-10', 45)],
      '2026-12-04',
    )

    expect(bilan.par_mois.map(({ mois }) => mois)).toEqual(['2026-09', '2026-10', '2026-12'])
  })

  it('laisse de côté les sessions hors des douze derniers mois', () => {
    const bilan = bilanCarnet(
      [session('2025-12-31', 500), session('2026-01-01', 60), session('2026-12-05', 500)],
      '2026-12-04',
    )

    expect(bilan.total_sessions).toBe(1)
    expect(bilan.duree_totale_minutes).toBe(60)
  })
})

describe('libellés d’une session', () => {
  it('affiche les heures sans les secondes', () => {
    expect(libelleHoraires({ heure_debut: '08:15:00', heure_fin: '09:45' })).toBe('08:15 – 09:45')
  })

  it('traduit les codes et garde un code inconnu tel quel', () => {
    const libelles = { dechets: 'Déchets', mousse: 'Mousse' }

    expect(libelleCodes(['dechets', 'mousse', 'nouveau'], libelles)).toBe('Déchets, Mousse, nouveau')
    expect(libelleCodes([], libelles)).toBe('')
  })
})

describe('repères du carnet', () => {
  const seance = (date, duree, spot = 'La Nord') => ({ date_session: date, duree_minutes: duree, ville: 'Hossegor', spot })
  // Le 4 décembre 2026 est un vendredi : sa semaine commence le lundi 30 novembre.
  const AUJOURDHUI = '2026-12-04'

  it('compte les semaines d’affilée, le mois en cours et la plus longue session', () => {
    const sessions = [seance('2026-12-02', 60), seance('2026-12-01', 30), seance('2026-11-25', 120, 'La Gravière'), seance('2026-11-17', 45), seance('2026-10-28', 90)]
    const reperes = reperesCarnet(sessions, AUJOURDHUI)

    expect(reperes.serie_semaines).toBe(3)
    expect(reperes.mois).toEqual({ sessions: 2, minutes: 90 })
    expect(reperes.record).toBe(sessions[2])
    expect(reperes.periode).toEqual({ au: AUJOURDHUI })
    expect(reperes.par_semaine).toContainEqual({ semaine: '2026-11-30', sessions: 2, minutes: 90 })
    expect(reperes.par_semaine).toHaveLength(4)
  })

  it('garde la série en cours quand la semaine actuelle n’a pas encore de session', () => {
    expect(reperesCarnet([seance('2026-11-25', 60), seance('2026-11-18', 60)], AUJOURDHUI).serie_semaines).toBe(2)
    expect(reperesCarnet([seance('2026-11-18', 60)], AUJOURDHUI).serie_semaines).toBe(0)
  })

  it('reste vide sans session', () => {
    expect(reperesCarnet([], AUJOURDHUI)).toEqual({
      serie_semaines: 0,
      record: null,
      mois: { sessions: 0, minutes: 0 },
      par_semaine: [],
      periode: { au: AUJOURDHUI },
    })
  })

  it('écrit l’adresse de l’export du surfeur', () => {
    expect(adresseExportSurfeur('léa 40')).toBe('/api/export?pseudo=l%C3%A9a+40')
  })
})
