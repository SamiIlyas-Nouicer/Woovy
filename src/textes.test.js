import { describe, expect, it } from 'vitest'
import { ACTIVITES, COMPTEURS, POLLUTIONS, PRODUITS, SYMPTOMES } from '../partage/session.js'
import { TEXTES } from './textes.js'

describe('textes de « Ma session »', () => {
  it.each([
    ['activites', ACTIVITES],
    ['produits', PRODUITS],
    ['pollutions', POLLUTIONS],
    ['symptomes', SYMPTOMES],
  ])('donnent un libellé à chaque code de %s, et à eux seuls', (groupe, codes) => {
    expect(Object.keys(TEXTES[groupe])).toEqual(codes)
  })

  it('donnent un libellé à chaque compteur de fréquentation', () => {
    for (const champ of Object.keys(COMPTEURS)) expect(TEXTES.session[champ]).toBeTruthy()
  })
})
