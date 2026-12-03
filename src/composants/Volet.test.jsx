import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import Volet from './Volet.jsx'

const volet = () => screen.getByText('Fréquentation du spot').closest('details')

describe('Volet', () => {
  it('est replié au départ et s’ouvre au clic', () => {
    render(
      <Volet titre="Fréquentation du spot">
        <p>contenu</p>
      </Volet>,
    )
    expect(volet()).not.toHaveAttribute('open')

    volet().open = true
    fireEvent(volet(), new Event('toggle'))

    expect(volet()).toHaveAttribute('open')
  })

  it('reste ouvert quand un de ses champs est en erreur', () => {
    render(
      <Volet titre="Fréquentation du spot" enErreur>
        <p>contenu</p>
      </Volet>,
    )

    expect(volet()).toHaveAttribute('open')
  })
})
