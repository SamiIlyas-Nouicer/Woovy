import { describe, expect, it } from 'vitest'
import {
  ACTIVITES,
  COMPTEURS,
  MESSAGES,
  POLLUTIONS,
  PRODUITS,
  SYMPTOMES,
  calculerDureeMinutes,
  dateDuJourParis,
  formaterDuree,
  validerPseudo,
  validerSession,
} from './session.js'

const minimale = {
  pseudo: 'Lea_40',
  ville: 'Hossegor',
  spot: 'La Gravière',
  date_session: '2026-12-03',
  heure_debut: '08:15',
  heure_fin: '09:45',
}

// Le 3 décembre 2026 à midi, heure de Paris.
const maintenant = new Date('2026-12-03T11:00:00Z')

const valider = (brut, options = { maintenant }) => validerSession(brut, options)
const erreursDe = (modifs, options) => valider({ ...minimale, ...modifs }, options).erreurs

describe('listes du sujet', () => {
  it('reprend les neuf produits de la fiche Surfrider', () => {
    expect(PRODUITS).toEqual([
      'creme_solaire',
      'parfum_deodorant',
      'creme_hydratante',
      'maquillage',
      'essence',
      'cigarette',
      'engrais_pesticides',
      'peintures',
      'autre',
    ])
  })

  it('reprend les cinq compteurs de fréquentation', () => {
    expect(Object.keys(COMPTEURS)).toEqual([
      'baigneurs',
      'pratiquants_nautiques',
      'bateaux_peche',
      'bateaux_loisir',
      'bateaux_voile',
    ])
  })

  it('propose le surf en premier et des pollutions visibles', () => {
    expect(ACTIVITES[0]).toBe('surf')
    expect(POLLUTIONS).toContain('dechets')
  })

  it('propose les symptômes suivis après une session', () => {
    expect(SYMPTOMES).toEqual(['otite', 'gastro', 'irritation_peau', 'irritation_yeux'])
  })
})

describe('calculerDureeMinutes', () => {
  it('calcule une durée dans la même journée', () => {
    expect(calculerDureeMinutes('08:15', '09:45')).toBe(90)
  })

  it('gère le passage de minuit', () => {
    expect(calculerDureeMinutes('23:30', '00:15')).toBe(45)
  })

  it('renvoie 0 pour deux heures identiques', () => {
    expect(calculerDureeMinutes('10:00', '10:00')).toBe(0)
  })

  it.each([
    ['24:00', '10:00'],
    ['10:00', '10:60'],
    ['8:15', '09:00'],
    [undefined, '09:00'],
  ])('renvoie null si une heure est invalide (%s, %s)', (debut, fin) => {
    expect(calculerDureeMinutes(debut, fin)).toBeNull()
  })
})

describe('formaterDuree', () => {
  it.each([
    [0, '00:00'],
    [5, '00:05'],
    [95, '01:35'],
    [1439, '23:59'],
  ])('formate %i minutes en %s', (minutes, attendu) => {
    expect(formaterDuree(minutes)).toBe(attendu)
  })
})

describe('validerSession : session valide', () => {
  it('complète une session minimale avec les valeurs par défaut', () => {
    expect(valider(minimale)).toEqual({
      valide: true,
      erreurs: {},
      session: {
        pseudo: 'lea_40',
        ville: 'Hossegor',
        spot: 'La Gravière',
        latitude: null,
        longitude: null,
        date_session: '2026-12-03',
        heure_debut: '08:15',
        heure_fin: '09:45',
        duree_minutes: 90,
        activite: 'surf',
        baigneurs: 0,
        pratiquants_nautiques: 0,
        bateaux_peche: 0,
        bateaux_loisir: 0,
        bateaux_voile: 0,
        produits: [],
        produit_autre: null,
        pollutions: [],
        symptomes: [],
        observations: null,
      },
    })
  })

  it('garde tous les champs renseignés et nettoie les textes', () => {
    const { valide, session } = valider({
      ...minimale,
      ville: '  Biarritz ',
      latitude: 43.48,
      longitude: -1.56,
      activite: 'kitesurf',
      baigneurs: '12',
      bateaux_voile: 3,
      produits: ['creme_solaire', 'autre', 'creme_solaire'],
      produit_autre: ' wax ',
      pollutions: ['dechets', 'mousse'],
      symptomes: ['otite', 'irritation_yeux', 'otite'],
      observations: ' Plastique sur la plage. ',
    })

    expect(valide).toBe(true)
    expect(session).toMatchObject({
      ville: 'Biarritz',
      latitude: 43.48,
      longitude: -1.56,
      activite: 'kitesurf',
      baigneurs: 12,
      bateaux_voile: 3,
      produits: ['creme_solaire', 'autre'],
      produit_autre: 'wax',
      pollutions: ['dechets', 'mousse'],
      symptomes: ['otite', 'irritation_yeux'],
      observations: 'Plastique sur la plage.',
    })
  })

  it('ignore la durée envoyée et la recalcule', () => {
    const { session } = valider({ ...minimale, duree_minutes: 5 })
    expect(session.duree_minutes).toBe(90)
  })

  it('oublie le produit « autre » quand la case n’est pas cochée', () => {
    const { session } = valider({ ...minimale, produits: ['essence'], produit_autre: 'wax' })
    expect(session.produit_autre).toBeNull()
  })

})

describe('validerSession : erreurs', () => {
  it.each([null, undefined, 'texte', 42])('refuse une entrée qui n’est pas un objet (%s)', (brut) => {
    const { valide, session, erreurs } = validerSession(brut)
    expect(valide).toBe(false)
    expect(session).toBeNull()
    expect(erreurs).toMatchObject({
      pseudo: MESSAGES.requis,
      ville: MESSAGES.requis,
      spot: MESSAGES.requis,
      date_session: MESSAGES.requis,
      heure_debut: MESSAGES.requis,
      heure_fin: MESSAGES.requis,
    })
  })

  it.each([
    [{ pseudo: 'a' }, 'pseudo', MESSAGES.pseudo],
    [{ pseudo: 'x'.repeat(31) }, 'pseudo', MESSAGES.pseudo],
    [{ pseudo: 12 }, 'pseudo', MESSAGES.requis],
    [{ ville: 'v'.repeat(81) }, 'ville', MESSAGES.texte_long],
    [{ spot: '   ' }, 'spot', MESSAGES.requis],
    [{ latitude: 91 }, 'latitude', MESSAGES.coordonnee],
    [{ longitude: '-1.5' }, 'longitude', MESSAGES.coordonnee],
    [{ longitude: Number.NaN }, 'longitude', MESSAGES.coordonnee],
    [{ date_session: '03/12/2026' }, 'date_session', MESSAGES.date],
    [{ date_session: '2026-02-30' }, 'date_session', MESSAGES.date],
    [{ date_session: '2026-13-01' }, 'date_session', MESSAGES.date],
    [{ heure_debut: '8h15' }, 'heure_debut', MESSAGES.heure],
    [{ heure_fin: '25:00' }, 'heure_fin', MESSAGES.heure],
    [{ heure_fin: '08:15' }, 'heure_fin', MESSAGES.duree],
    [{ activite: 'ski' }, 'activite', MESSAGES.choix],
    [{ baigneurs: -1 }, 'baigneurs', MESSAGES.entier],
    [{ baigneurs: 2.5 }, 'baigneurs', MESSAGES.entier],
    [{ pratiquants_nautiques: 'beaucoup' }, 'pratiquants_nautiques', MESSAGES.entier],
    [{ bateaux_peche: 1000 }, 'bateaux_peche', MESSAGES.entier],
    [{ produits: 'essence' }, 'produits', MESSAGES.choix],
    [{ produits: ['wax'] }, 'produits', MESSAGES.choix],
    [{ pollutions: ['inconnue'] }, 'pollutions', MESSAGES.choix],
    [{ symptomes: ['rhume'] }, 'symptomes', MESSAGES.choix],
    [{ symptomes: 'otite' }, 'symptomes', MESSAGES.choix],
    [{ date_session: '2026-12-04' }, 'date_session', MESSAGES.date_future],
    [{ produits: ['autre'] }, 'produit_autre', MESSAGES.requis],
    [{ produits: ['autre'], produit_autre: 'p'.repeat(81) }, 'produit_autre', MESSAGES.texte_long],
    [{ observations: 'o'.repeat(501) }, 'observations', MESSAGES.texte_long],
  ])('signale %o sur le champ %s', (modifs, champ, message) => {
    expect(erreursDe(modifs)).toEqual({ [champ]: message })
  })

  it('cumule les erreurs de plusieurs champs', () => {
    expect(erreursDe({ pseudo: '', heure_debut: '', baigneurs: -3 })).toEqual({
      pseudo: MESSAGES.requis,
      heure_debut: MESSAGES.requis,
      baigneurs: MESSAGES.entier,
    })
  })
})

describe('dateDuJourParis', () => {
  it.each([
    ['2026-12-03T22:59:59Z', '2026-12-03', 'une seconde avant minuit en hiver'],
    ['2026-12-03T23:00:00Z', '2026-12-04', 'minuit pile en hiver (UTC+1)'],
    ['2026-07-14T21:59:59Z', '2026-07-14', "une seconde avant minuit en été"],
    ['2026-07-14T22:00:00Z', '2026-07-15', "minuit pile en été (UTC+2)"],
    ['2026-12-31T23:30:00Z', '2027-01-01', 'le passage à la nouvelle année'],
  ])('à %s il est le %s à Paris : %s', (instant, attendu) => {
    expect(dateDuJourParis(new Date(instant))).toBe(attendu)
  })

  it("utilise l'heure courante par défaut", () => {
    expect(dateDuJourParis()).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('validerSession : pas de date dans le futur, à l’heure de Paris', () => {
  const session4Decembre = { ...minimale, date_session: '2026-12-04' }

  it('refuse le 4 décembre à 23:59 le 3 à Paris', () => {
    const avantMinuit = new Date('2026-12-03T22:59:00Z')
    expect(validerSession(session4Decembre, { maintenant: avantMinuit }).erreurs).toEqual({
      date_session: MESSAGES.date_future,
    })
  })

  it('accepte le 4 décembre à 00:00 le 4 à Paris, alors qu’il est encore le 3 en UTC', () => {
    const minuit = new Date('2026-12-03T23:00:00Z')
    expect(validerSession(session4Decembre, { maintenant: minuit }).valide).toBe(true)
  })

  it('accepte la date du jour et les dates passées', () => {
    expect(erreursDe({ date_session: '2026-12-03' })).toEqual({})
    expect(erreursDe({ date_session: '2020-06-01' })).toEqual({})
  })

  it("compare à l'heure courante quand aucun instant n'est donné", () => {
    expect(validerSession({ ...minimale, date_session: '2999-01-01' }).erreurs).toEqual({
      date_session: MESSAGES.date_future,
    })
    expect(validerSession({ ...minimale, date_session: '2020-06-01' }).valide).toBe(true)
  })
})

describe('validerPseudo', () => {
  it('nettoie et met en minuscules', () => {
    expect(validerPseudo('  Lea_40 ')).toEqual({ valeur: 'lea_40' })
  })

  it.each([
    [undefined, MESSAGES.requis],
    ['   ', MESSAGES.requis],
    [42, MESSAGES.requis],
    ['a', MESSAGES.pseudo],
    ['x'.repeat(31), MESSAGES.pseudo],
  ])('refuse %o', (brut, message) => {
    expect(validerPseudo(brut)).toEqual({ erreur: message })
  })
})
