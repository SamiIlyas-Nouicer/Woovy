import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { CLE_OUVERTURE } from './ouverture.js'

async function allerA(hash) {
  await act(async () => {
    globalThis.location.hash = hash
    globalThis.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

beforeEach(() => {
  // L'écran d'ouverture a ses propres tests plus bas.
  localStorage.setItem(CLE_OUVERTURE, 'vue')
})

afterEach(() => {
  globalThis.location.hash = ''
  localStorage.clear()
  vi.useRealTimers()
})

describe('App', () => {
  it('ouvre « Ma session » par défaut', async () => {
    render(<App />)

    expect(await screen.findByRole('heading', { level: 1, name: 'Note ta session' })).toBeInTheDocument()
  })

  it('propose les cinq onglets et signale l’onglet courant', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })

    const barre = screen.getByRole('navigation', { name: 'Navigation principale' })
    const liens = within(barre).getAllByRole('link')

    expect(liens.map((lien) => lien.textContent)).toEqual([
      'Conditions',
      'Ma session',
      'Mon carnet',
      'Mon matériel',
      'Espace Surfrider',
    ])
    expect(within(barre).getByRole('link', { name: 'Ma session' })).toHaveAttribute('aria-current', 'page')
    expect(within(barre).getByRole('link', { name: 'Conditions' })).not.toHaveAttribute('aria-current')
  })

  it.each([
    ['#/conditions', 'Conditions'],
    ['#/carnet', 'Mon carnet'],
    ['#/surfrider', 'Espace Surfrider'],
    ['#/materiel', 'Mon matériel'],
    ['#/legerete', 'Légèreté et mémoire'],
    ['#/aide', 'Besoin d’aide ?'],
  ])('affiche l’écran de %s', async (hash, titre) => {
    render(<App />)

    await allerA(hash)

    // Le premier chargement d'un écran peut dépasser la seconde par défaut quand la machine est occupée.
    expect(await screen.findByRole('heading', { level: 1, name: titre }, { timeout: 5000 })).toBeInTheDocument()
  })

  it('range les liens annexes dans une carte « Plus »', () => {
    render(<App />)

    const pied = within(screen.getByRole('contentinfo', { name: 'Pied de page' }))
    expect(pied.getByRole('heading', { level: 2, name: 'Plus' })).toBeInTheDocument()
    expect(pied.getAllByRole('link')).toHaveLength(3)
  })

  it('fait de « Mon matériel » un onglet, sans doublon dans l’en-tête', async () => {
    render(<App />)
    expect(screen.getAllByRole('link', { name: 'Mon matériel' })).toHaveLength(1)
    const lien = within(screen.getByRole('navigation', { name: 'Navigation principale' })).getByRole('link', { name: 'Mon matériel' })
    expect(lien.querySelector('svg')).toBeInTheDocument()
    expect(lien).toHaveAttribute('href', '#/materiel')

    await allerA('#/materiel')

    expect(lien).toHaveAttribute('aria-current', 'page')
    await screen.findByRole('heading', { level: 1, name: 'Mon matériel' })
  })

  it('relie le pied de page à la page « Légèreté »', async () => {
    render(<App />)
    const pied = screen.getByRole('contentinfo', { name: 'Pied de page' })
    const lien = within(pied).getByRole('link', { name: 'Légèreté et mémoire (< 300 Mo)' })
    expect(lien).toHaveAttribute('href', '#/legerete')

    await allerA('#/legerete')

    expect(lien).toHaveAttribute('aria-current', 'page')
    await screen.findByRole('heading', { level: 1, name: 'Légèreté et mémoire' })
  })

  it('offre un lien d’évitement vers le contenu', () => {
    render(<App />)

    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveAttribute('href', '#contenu')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenu')
  })

  it('relie le pied de page à la page d’aide', async () => {
    render(<App />)
    const pied = screen.getByRole('contentinfo', { name: 'Pied de page' })
    expect(within(pied).getByRole('link', { name: 'Besoin d’aide ?' })).toHaveAttribute('href', '#/aide')

    await allerA('#/aide')

    await screen.findByRole('heading', { level: 1, name: 'Besoin d’aide ?' })
    expect(document.title).toBe('Besoin d’aide ? — Woovy')
  })
})

describe('Écran d’ouverture', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('s’affiche à la première visite puis se ferme seul en 1,2 s', () => {
    vi.useFakeTimers()
    render(<App />)

    expect(screen.getByRole('img', { name: 'Woovy' })).toBeInTheDocument()
    expect(screen.getByText('Surfe. Note. Protège l’océan.')).toBeInTheDocument()
    const passer = screen.getByRole('button', { name: 'Passer' })
    expect(passer).toHaveFocus()

    act(() => vi.advanceTimersByTime(1200))

    expect(screen.queryByRole('button', { name: 'Passer' })).not.toBeInTheDocument()
    expect(localStorage.getItem(CLE_OUVERTURE)).toBe('vue')
    expect(screen.getByRole('main')).toHaveFocus()
  })

  it('se passe au clavier avec Échap ou le bouton', () => {
    const { unmount } = render(<App />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('button', { name: 'Passer' })).not.toBeInTheDocument()
    unmount()

    localStorage.clear()
    render(<App />)
    fireEvent.keyDown(document, { key: 'Entrée' })
    fireEvent.click(screen.getByRole('button', { name: 'Passer' }))
    expect(screen.queryByRole('button', { name: 'Passer' })).not.toBeInTheDocument()
  })

  it('ne revient pas aux visites suivantes', () => {
    localStorage.setItem(CLE_OUVERTURE, 'vue')
    render(<App />)

    expect(screen.queryByRole('button', { name: 'Passer' })).not.toBeInTheDocument()
  })
})
