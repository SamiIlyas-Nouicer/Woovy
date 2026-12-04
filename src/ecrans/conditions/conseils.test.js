import { describe, expect, it } from 'vitest'
import { trouverProduit } from '../../../partage/produits.js'
import { PRODUIT_COMBINAISON, PRODUIT_CREME, bandeHoraire, combinaisonPour, creneauAffiche, formaterHeureMinute, noteEnTexte } from './conseils.js'

const heure = (rang, modif = {}) => ({
  heure: `2026-12-04T${String(8 + rang).padStart(2, '0')}:00`,
  houle_m: 1.2,
  houle_periode_s: 10,
  vent_noeuds: 12,
  vent_direction: 90,
  niveau_mer_m: 1 + rang * 0.2,
  ...modif,
})

describe('conseils d’avant session', () => {
  it.each([
    [24, 'short'],
    [22, 'short'],
    [19.5, 'shorty'],
    [15.1, 'c32'],
    [12, 'c43'],
    [9, 'c54'],
    [null, null],
    [undefined, null],
  ])('eau à %j °C → %j', (eau, attendu) => {
    expect(combinaisonPour(eau)).toBe(attendu)
  })

  it('écrit les heures du soleil et les étoiles', () => {
    expect(formaterHeureMinute('2026-12-04T08:12')).toBe('8 h 12')
    expect(formaterHeureMinute('2026-12-04T17:05')).toBe('17 h 05')
    expect(noteEnTexte(3.5)).toBe('3,5')
    expect(noteEnTexte(5)).toBe('5')
  })

  it('prépare douze heures au plus, avec note, houle, vent et marée', () => {
    const heures = Array.from({ length: 14 }, (_, rang) => heure(rang))
    const bande = bandeHoraire(heures, 270)

    expect(bande).toHaveLength(12)
    expect(bande[0]).toEqual({
      cle: '2026-12-04T08:00',
      heure: '8 h',
      note: 5,
      houle: '1,2 m',
      periode: '10 s',
      vent: '12 nds',
      direction: 90,
      cardinal: 'E',
      maree: 'monte',
    })
  })

  it('écrit le meilleur créneau, ou rien sans donnée', () => {
    const heures = [heure(0, { vent_direction: 270, niveau_mer_m: 2 }), heure(1, { niveau_mer_m: 1 }), heure(2, { niveau_mer_m: 1.5 })]
    expect(creneauAffiche(heures, 270)).toEqual({ debut: '9 h', fin: '10 h', note: '4,5' })
    expect(creneauAffiche([], 270)).toBeNull()
  })

  it('renvoie vers des fiches qui existent dans Mon matériel', () => {
    expect(trouverProduit(PRODUIT_CREME).nature).toBe('crème solaire')
    expect(trouverProduit(PRODUIT_COMBINAISON).nature).toBe('combinaison de surf')
  })
})
