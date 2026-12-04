// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { HEURES_CRENEAU, meilleurCreneau, noterHeure, noterHeures, ventDe } from './qualite-surf.js'

const heure = (modif = {}) => ({
  heure: '2026-12-04T08:00',
  houle_m: 1.2,
  houle_periode_s: 10,
  vent_noeuds: 12,
  vent_direction: 180,
  niveau_mer_m: 1,
  ...modif,
})
// Spot tourné vers l'ouest : le vent d'est vient de la terre.
const OUEST = 270

describe('ventDe', () => {
  it.each([
    [270, 'mer'],
    [330, 'mer'],
    [10, 'travers'],
    [90, 'terre'],
    [150, 'terre'],
    [null, null],
  ])('vent venant de %j → %j', (direction, attendu) => {
    expect(ventDe(direction, OUEST)).toBe(attendu)
  })

  it('ne dit rien sans orientation du spot', () => {
    expect(ventDe(90, undefined)).toBeNull()
  })
})

describe('noterHeure', () => {
  it.each([
    ['houle moyenne, période moyenne, vent de travers', {}, 3],
    ['vent de terre', { vent_direction: 90 }, 4],
    ['longue période et vent de terre', { vent_direction: 90, houle_periode_s: 14 }, 5],
    ['vent faible', { vent_noeuds: 4, vent_direction: 270 }, 4],
    ['vent de mer fort', { vent_noeuds: 20, vent_direction: 270 }, 2],
    ['vent de mer modéré', { vent_noeuds: 12, vent_direction: 270 }, 3],
    ['petite houle courte', { houle_m: 0.4, houle_periode_s: 5 }, 1],
    ['mer plate', { houle_m: 0.1, houle_periode_s: 5, vent_noeuds: 20, vent_direction: 270 }, 1],
    ['grosse houle', { houle_m: 3.2 }, 2],
    ['vent inconnu', { vent_noeuds: null, vent_direction: null }, 3],
  ])('%s → %i', (_cas, modif, attendu) => {
    expect(noterHeure(heure(modif), undefined, OUEST)).toBe(attendu)
  })

  it('ajoute un point à marée montante, pas à marée descendante', () => {
    expect(noterHeure(heure(), heure({ niveau_mer_m: 1.4 }), OUEST)).toBe(4)
    expect(noterHeure(heure(), heure({ niveau_mer_m: 0.6 }), OUEST)).toBe(3)
  })

  it('ne note pas une heure sans houle connue', () => {
    expect(noterHeure(heure({ houle_m: null }), undefined, OUEST)).toBeNull()
  })
})

describe('meilleurCreneau', () => {
  const journee = (notesVoulues) =>
    notesVoulues.map((vent, rang) => heure({ heure: `2026-12-04T${String(8 + rang).padStart(2, '0')}:00`, vent_direction: vent }))

  it('garde les heures voisines de même note et finit à la fin de la dernière', () => {
    const heures = journee([180, 90, 90, 180, 90])
    expect(noterHeures(heures, OUEST)).toEqual([3, 4, 4, 3, 4])
    expect(meilleurCreneau(heures, OUEST)).toEqual({ debut: '2026-12-04T09:00', fin: '2026-12-04T11:00', note: 4 })
  })

  it('s’arrête à la dernière heure connue', () => {
    expect(meilleurCreneau(journee([180, 90]), OUEST)).toEqual({ debut: '2026-12-04T09:00', fin: '2026-12-04T09:00', note: 4 })
  })

  it('ne regarde que les douze prochaines heures', () => {
    const heures = [...journee(Array(HEURES_CRENEAU).fill(180)), heure({ heure: '2026-12-04T20:00', vent_direction: 90 })]
    expect(noterHeures(heures, OUEST)).toHaveLength(HEURES_CRENEAU)
    expect(meilleurCreneau(heures, OUEST).note).toBe(3)
  })

  it('rend null sans aucune heure notée', () => {
    expect(meilleurCreneau([], OUEST)).toBeNull()
    expect(meilleurCreneau([heure({ houle_m: null })], OUEST)).toBeNull()
  })
})
