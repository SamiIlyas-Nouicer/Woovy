import { act, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App.jsx'
import { ecranDepuisHash, viseQualiteEau } from '../navigation.js'
import { CLE_OUVERTURE } from '../ouverture.js'
import MaSession from './MaSession.jsx'
import QualiteEau from './QualiteEau.jsx'

const RELEVE = {
  id: 'a',
  date_session: '2026-12-03',
  ville: 'Biarritz',
  spot: 'Côte des Basques',
  pollutions: ['algues', 'microplastiques'],
  observations: 'Algues au bord',
}
const reponse = (corps, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => corps })

beforeEach(() => {
  localStorage.setItem(CLE_OUVERTURE, 'vue')
  localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea', ville: 'Biarritz', spot: 'Côte des Basques' }))
  vi.stubGlobal('fetch', vi.fn(async () => reponse({ signalements: [RELEVE] })))
})

afterEach(() => {
  globalThis.location.hash = ''
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('Qualité de l’eau', () => {
  it('montre les derniers relevés du spot choisi', async () => {
    render(<QualiteEau />)

    expect(screen.getByRole('heading', { level: 1, name: 'Qualité de l’eau' })).toBeInTheDocument()
    expect(await screen.findByText('1 relevé(s) récent(s) sur ce spot')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith('/api/signalements?ville=Biarritz&spot=C%C3%B4te+des+Basques&limite=10', { method: 'GET' })
    const releves = within(screen.getByRole('heading', { level: 2, name: 'Derniers relevés' }).closest('section'))
    expect(releves.getByText('Algues')).toBeInTheDocument()
    // Un code inconnu de l'appli reste affiché tel quel.
    expect(releves.getByText('microplastiques')).toBeInTheDocument()
    expect(releves.getByText('Algues au bord')).toBeInTheDocument()
    expect(releves.getByText('3 décembre 2026')).toBeInTheDocument()
  })

  it('le dit quand rien n’est signalé, et garde le bouton pendant une erreur', async () => {
    fetch.mockResolvedValueOnce(reponse({ signalements: [] }))
    const { unmount } = render(<QualiteEau />)
    expect(await screen.findByText('Aucune pollution signalée pour l’instant.')).toBeInTheDocument()
    unmount()

    fetch.mockResolvedValueOnce(reponse({ erreur: 'Erreur du serveur.' }, false))
    render(<QualiteEau />)
    expect(await screen.findByRole('alert')).toHaveTextContent('Erreur du serveur.')
    expect(screen.getByRole('link', { name: 'Signaler ce que je vois' })).toBeInTheDocument()
  })

  it('« Signaler ce que je vois » ouvre Ma session sur la qualité de l’eau', async () => {
    render(<QualiteEau />)
    const bouton = screen.getByRole('link', { name: 'Signaler ce que je vois' })
    expect(bouton).toHaveAttribute('href', '#/session?eau')
    await screen.findByText('Derniers relevés')

    expect(ecranDepuisHash('#/session?eau')).toBe('session')
    expect(viseQualiteEau('#/session?eau')).toBe(true)
    expect(viseQualiteEau('#/session')).toBe(false)
    expect(viseQualiteEau(undefined)).toBe(false)
  })

  it('Ma session met le focus sur la première pastille de qualité de l’eau', () => {
    globalThis.location.hash = '#/session?eau'
    render(<MaSession />)

    expect(screen.getByRole('checkbox', { name: 'Déchets' })).toHaveFocus()
  })

  it('s’ouvre depuis le pied de page et depuis le badge de Conditions, avec la puce du spot', async () => {
    globalThis.location.hash = '#/conditions'
    render(<App />)
    const badge = await screen.findByRole('link', { name: 'Qualité de l’eau', current: false })
    expect(badge).toHaveAttribute('href', '#/eau')

    await act(async () => {
      globalThis.location.hash = '#/eau'
      globalThis.dispatchEvent(new HashChangeEvent('hashchange'))
    })

    expect(await screen.findByRole('heading', { level: 1, name: 'Qualité de l’eau' })).toBeInTheDocument()
    expect(screen.getByLabelText('Spot choisi')).toHaveDisplayValue('Côte des Basques — Biarritz')
    expect(within(screen.getByRole('contentinfo')).getByRole('link', { name: 'Qualité de l’eau' })).toHaveAttribute('aria-current', 'page')
    expect(document.title).toBe('Qualité de l’eau — Woovy')
  })
})
