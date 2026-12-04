// @vitest-environment node
import { describe, expect, it } from 'vitest'
import {
  debutDesDouzeMois,
  lireFiltreExport,
  lireFiltreSignalements,
  lireFiltreStatistiques,
} from './parametres-surfrider.js'

const params = (texte) => new URLSearchParams(texte)
const MAINTENANT = new Date('2026-12-03T23:30:00Z') // déjà le 4 décembre à Paris

describe('debutDesDouzeMois', () => {
  it.each([
    ['2026-12-04', '2026-01-01'],
    ['2026-11-30', '2025-12-01'],
    ['2026-01-15', '2025-02-01'],
  ])('%s → %s', (date, attendu) => {
    expect(debutDesDouzeMois(date)).toBe(attendu)
  })
})

describe('lireFiltreStatistiques', () => {
  it('prend par défaut les douze derniers mois, jusqu’à la date du jour à Paris', () => {
    expect(lireFiltreStatistiques(params(''), MAINTENANT)).toEqual({
      valide: true,
      filtre: { du: '2026-01-01', au: '2026-12-04', ville: null, spot: null },
      erreurs: {},
    })
  })

  it('complète une date seule', () => {
    expect(lireFiltreStatistiques(params('au=2026-06-10'), MAINTENANT).filtre).toMatchObject({
      du: '2025-07-01',
      au: '2026-06-10',
    })
    expect(lireFiltreStatistiques(params('du=2026-03-01'), MAINTENANT).filtre).toMatchObject({
      du: '2026-03-01',
      au: '2026-12-04',
    })
  })

  it('garde le spot, sans espaces autour', () => {
    expect(lireFiltreStatistiques(params('spot=%20La%20Nord%20'), MAINTENANT).filtre.spot).toBe('La Nord')
  })

  it('garde la ville, sans espaces autour', () => {
    expect(lireFiltreStatistiques(params('ville=%20Hossegor%20'), MAINTENANT).filtre.ville).toBe('Hossegor')
  })

  it('refuse une date inexistante, une ville trop longue et une période à l’envers', () => {
    expect(lireFiltreStatistiques(params(`du=2026-02-30&ville=${'x'.repeat(81)}`), MAINTENANT)).toEqual({
      valide: false,
      filtre: null,
      erreurs: { du: 'Écris la date au format AAAA-MM-JJ.', ville: 'Ce texte est trop long.' },
    })
    expect(lireFiltreStatistiques(params('du=2026-05-01&au=2026-04-01'), MAINTENANT).erreurs).toEqual({
      du: 'La date de début doit précéder la date de fin.',
    })
  })

  it('refuse un début après la date du jour quand la fin est absente', () => {
    expect(lireFiltreStatistiques(params('du=2027-01-01'), MAINTENANT).valide).toBe(false)
  })
})

describe('lireFiltreExport', () => {
  it('ne met aucune borne de date par défaut', () => {
    expect(lireFiltreExport(params(''))).toEqual({
      valide: true,
      filtre: { du: null, au: null, ville: null, spot: null, pseudo: null },
      erreurs: {},
    })
  })

  it('garde les filtres donnés', () => {
    expect(lireFiltreExport(params('du=2026-01-01&au=2026-02-01&ville=Anglet')).filtre).toEqual({
      du: '2026-01-01',
      au: '2026-02-01',
      ville: 'Anglet',
      spot: null,
      pseudo: null,
    })
  })

  it('lit le pseudo du surfeur en minuscules, et refuse un pseudo trop long', () => {
    expect(lireFiltreExport(params('pseudo=%20Lea_40%20')).filtre.pseudo).toBe('lea_40')
    const refus = lireFiltreExport(params(`pseudo=${'a'.repeat(31)}`))
    expect(refus.valide).toBe(false)
    expect(refus.erreurs.pseudo).toBe('Ton pseudo doit faire entre 2 et 30 caractères.')
  })
})

describe('lireFiltreSignalements', () => {
  it('limite à 50 par défaut', () => {
    expect(lireFiltreSignalements(params('')).filtre).toEqual({ du: null, au: null, ville: null, spot: null, limite: 50 })
  })

  it('accepte une limite entre 1 et 200', () => {
    expect(lireFiltreSignalements(params('limite=200')).filtre.limite).toBe(200)
  })

  it.each(['0', '201', '1.5', 'abc'])('refuse la limite « %s »', (limite) => {
    expect(lireFiltreSignalements(params(`limite=${limite}`)).erreurs).toEqual({
      limite: 'Nombre entier entre 1 et 200 attendu.',
    })
  })
})
