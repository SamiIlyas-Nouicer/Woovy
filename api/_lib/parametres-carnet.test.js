// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { MESSAGES } from '../../partage/session.js'
import { MESSAGE_LIMITE, lireFiltreCarnet } from './parametres-carnet.js'

const lire = (requete) => lireFiltreCarnet(new URLSearchParams(requete))

describe('lireFiltreCarnet', () => {
  it('met le pseudo en minuscules et prend 50 sessions par défaut', () => {
    expect(lire('pseudo=Lea_40')).toEqual({
      valide: true,
      filtre: { pseudo: 'lea_40', limite: 50 },
      erreurs: {},
    })
  })

  it.each([
    ['1', 1],
    ['200', 200],
    [' 12 ', 12],
    ['', 50],
  ])('accepte la limite « %s »', (limite, attendu) => {
    expect(lire(`pseudo=lea&limite=${limite}`).filtre.limite).toBe(attendu)
  })

  it.each(['0', '201', '-5', '2.5', '1e2', 'dix', '0x10'])('refuse la limite « %s »', (limite) => {
    expect(lire(`pseudo=lea&limite=${limite}`)).toEqual({
      valide: false,
      filtre: null,
      erreurs: { limite: MESSAGE_LIMITE },
    })
  })

  it.each([
    ['', MESSAGES.requis],
    ['pseudo=', MESSAGES.requis],
    ['pseudo=a', MESSAGES.pseudo],
    [`pseudo=${'x'.repeat(31)}`, MESSAGES.pseudo],
  ])('refuse la requête « %s »', (requete, message) => {
    expect(lire(requete).erreurs).toEqual({ pseudo: message })
  })

  it('cumule les erreurs', () => {
    expect(lire('limite=999').erreurs).toEqual({ pseudo: MESSAGES.requis, limite: MESSAGE_LIMITE })
  })
})
