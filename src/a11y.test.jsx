import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import Ouverture from './composants/Ouverture.jsx'
import Aide from './ecrans/Aide.jsx'
import Conditions from './ecrans/Conditions.jsx'
import EspaceSurfrider from './ecrans/EspaceSurfrider.jsx'
import Legerete from './ecrans/Legerete.jsx'
import MaSession from './ecrans/MaSession.jsx'
import RaconteSession from './ecrans/ma-session/RaconteSession.jsx'
import MonCarnet from './ecrans/MonCarnet.jsx'
import MonMateriel from './ecrans/MonMateriel.jsx'
import PartageSession from './ecrans/partage/PartageSession.jsx'
import QualiteEau from './ecrans/QualiteEau.jsx'

vi.mock('./ecrans/surfrider/CarteSpots.jsx', () => ({
  default: () => <div role="region" aria-label="Carte des spots fréquentés" />,
}))

const RACINE = resolve(import.meta.dirname, '..')

function enRgb(hex) {
  return hex
    .slice(1)
    .match(/../g)
    .map((composante) => Number.parseInt(composante, 16))
}

function luminance(hex) {
  const [r, g, b] = enRgb(hex).map((composante) => {
    const valeur = composante / 255
    return valeur <= 0.03928 ? valeur / 12.92 : ((valeur + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contraste(a, b) {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

function extraireCouleursTheme(css) {
  const brutes = {}
  for (const [, nom, valeur] of css.matchAll(/--(couleur-[a-z-]+):\s*([^;]+);/g)) {
    brutes[nom] = valeur.trim()
  }
  const resoudre = (valeur) => {
    if (/^#[0-9a-fA-F]{6}$/.test(valeur)) return valeur
    const ref = /^var\(--(couleur-[a-z-]+)\)$/.exec(valeur)
    if (ref) return resoudre(brutes[ref[1]])
    if (valeur.startsWith('color-mix(in srgb,') && valeur.endsWith(')')) {
      const [gauche, droite] = valeur.slice(18, -1).split(',')
      const morceau = gauche.trim()
      const espace = morceau.lastIndexOf(' ')
      const a = enRgb(resoudre(morceau.slice(0, espace).trim()))
      const p = Number.parseFloat(morceau.slice(espace + 1)) / 100
      const b = enRgb(resoudre(droite.trim()))
      return `#${a.map((v, i) => Math.round(v * p + b[i] * (1 - p)).toString(16).padStart(2, '0')).join('')}`
    }
    return valeur
  }
  return Object.fromEntries(Object.keys(brutes).map((nom) => [nom, resoudre(brutes[nom])]))
}

function verifierHierarchieTitres(conteneur) {
  const titres = [...conteneur.querySelectorAll('h1, h2, h3, h4, h5, h6')]
  const niveaux = titres.map((titre) => Number(titre.tagName.slice(1)))
  expect(niveaux.filter((n) => n === 1)).toHaveLength(1)
  expect(niveaux[0]).toBe(1)
  for (let i = 1; i < niveaux.length; i += 1) {
    expect(niveaux[i] - niveaux[i - 1]).toBeLessThanOrEqual(1)
  }
}

function verifierTableaux(conteneur) {
  for (const tableau of conteneur.querySelectorAll('table')) {
    expect(tableau.querySelector('caption')?.textContent?.trim()).toBeTruthy()
    expect(tableau.querySelectorAll('th[scope="col"]').length).toBeGreaterThan(0)
    expect(tableau.querySelectorAll('th[scope="row"]').length).toBeGreaterThan(0)
  }
}

beforeEach(() => {
  localStorage.setItem('woovy.ouverture', 'vue')
})

afterEach(() => {
  globalThis.location.hash = ''
  localStorage.clear()
  vi.unstubAllGlobals()
})

describe('Accessibilité (a11y)', () => {
  it('déclare lang="fr" et un titre dans index.html', () => {
    const html = readFileSync(resolve(RACINE, 'index.html'), 'utf8')
    expect(html).toMatch(/<html\s+lang="fr">/)
    expect(html).toMatch(/<title>[^<]+<\/title>/)
  })

  it('garde des accolades équilibrées et un focus contrasté dans src/theme.css', () => {
    const css = readFileSync(resolve(RACINE, 'src/theme.css'), 'utf8')
    const ouvrantes = (css.match(/\{/g) ?? []).length
    const fermantes = (css.match(/\}/g) ?? []).length
    expect(ouvrantes).toBe(fermantes)
    expect(css).toContain(':focus-visible')
    expect(css).toContain('.entete :focus-visible')
  })

  it('respecte les ratios de contraste WCAG AA pour les couleurs du thème', () => {
    const css = readFileSync(resolve(RACINE, 'src/theme.css'), 'utf8')
    const c = extraireCouleursTheme(css)

    const pairesTexte = [
      ['couleur-texte', 'couleur-fond'],
      ['couleur-texte', 'couleur-surface'],
      ['couleur-texte-discret', 'couleur-fond'],
      ['couleur-texte-discret', 'couleur-surface'],
      ['couleur-primaire-fonce', 'couleur-fond'],
      ['couleur-primaire-fonce', 'couleur-surface'],
      ['couleur-sur-primaire', 'couleur-texte-discret'],
      ['couleur-texte', 'couleur-accent'],
      ['couleur-texte', 'couleur-secondaire'],
      ['couleur-sur-primaire', 'couleur-primaire-fonce'],
      ['couleur-accent', 'couleur-primaire-fonce'],
      ['couleur-erreur', 'couleur-surface'],
      ['couleur-succes', 'couleur-surface'],
    ]
    for (const [avant, arriere] of pairesTexte) {
      expect(contraste(c[avant], c[arriere]), `${avant} sur ${arriere}`).toBeGreaterThanOrEqual(4.5)
    }

    const pairesInterface = [
      ['couleur-sur-primaire', 'couleur-primaire'],
      ['couleur-focus', 'couleur-fond'],
      ['couleur-focus', 'couleur-surface'],
      ['couleur-accent', 'couleur-primaire'],
      ['couleur-donnee', 'couleur-surface'],
    ]
    for (const [avant, arriere] of pairesInterface) {
      expect(contraste(c[avant], c[arriere]), `${avant} sur ${arriere}`).toBeGreaterThanOrEqual(3)
    }
  })

  it('met à jour le titre du document selon l’écran actif', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })
    expect(document.title).toBe('Ma session — Woovy')

    await act(async () => {
      globalThis.location.hash = '#/legerete'
      globalThis.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    await screen.findByRole('heading', { level: 1, name: 'Légèreté et mémoire' })
    expect(document.title).toBe('Légèreté — Woovy')
  })

  it('respecte la hiérarchie de titres sur Ma session', () => {
    const { container } = render(<MaSession />)
    verifierHierarchieTitres(container)
  })

  it('respecte la hiérarchie de titres, les alt et les tableaux sur Mon matériel', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({ erreur: 'Indisponible' }) }))
    globalThis.location.hash = '#/materiel?produit=chaussettes-rs-100'
    const { container } = render(<MonMateriel />)
    await screen.findByText(/Conditions indisponibles/)
    verifierHierarchieTitres(container)
    // Une image seule a un texte alternatif ; dans un bouton déjà nommé, elle est décorative (alt vide).
    for (const image of container.querySelectorAll('img')) {
      expect(image.hasAttribute('alt')).toBe(true)
      if (!image.closest('button')) expect(image.getAttribute('alt').trim()).toBeTruthy()
    }
    for (const bouton of container.querySelectorAll('button')) {
      expect(bouton).toHaveAccessibleName()
    }

    fireEvent.click(screen.getByRole('button', { name: /Vélo gravel SRAM/ }))
    await screen.findByText(/Conditions indisponibles/)
    verifierHierarchieTitres(container)
    verifierTableaux(container)
  })

  it('expose les attributs ARIA de la barre de confort de lecture sur Mon matériel', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 502, json: async () => ({ erreur: 'Indisponible' }) }))
    globalThis.location.hash = '#/materiel?produit=chaussettes-rs-100'
    render(<MonMateriel />)
    await screen.findByText(/Conditions indisponibles/)

    const barre = screen.getByRole('group', { name: 'Confort de lecture' })
    const boutonEpure = within(barre).getByRole('button', { name: 'Lecture épurée' })
    expect(boutonEpure).toHaveAttribute('aria-pressed', 'false')
    expect(within(barre).getByRole('button', { name: 'Réduire le texte' })).toBeDisabled()
    expect(within(barre).getByRole('button', { name: 'Agrandir le texte' })).toBeEnabled()

    fireEvent.click(boutonEpure)
    expect(boutonEpure).toHaveAttribute('aria-pressed', 'true')
  })

  it('respecte la hiérarchie de titres et les tableaux sur Légèreté', () => {
    const { container } = render(<Legerete />)
    verifierHierarchieTitres(container)
    verifierTableaux(container)
  })

  it('respecte la hiérarchie de titres et le nom du spot sur Conditions', async () => {
    const actuel = {
      heure: '2026-12-04T14:00',
      vagues_m: 1.5,
      vagues_direction: 290,
      vagues_periode_s: 11,
      houle_m: 1.4,
      houle_direction: 290,
      houle_periode_s: 10,
      eau_c: 15,
      niveau_mer_m: 0.6,
      air_c: 10,
      vent_noeuds: 8,
      vent_direction: 120,
      rafales_noeuds: 10,
      code_meteo: 0,
    }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ actuel, heures: [actuel], source: { nom: 'Open-Meteo', url: 'https://open-meteo.com/' } }),
    }))

    const { container } = render(<Conditions />)
    await screen.findByText('Prévision pour 14 h')

    verifierHierarchieTitres(container)
    expect(screen.getByText('La Gravière — Hossegor')).toBeInTheDocument()
  })

  it('respecte la hiérarchie de titres et le formulaire pseudo sur Mon carnet', async () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord' }))
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        sessions: [
          {
            id: '1',
            spot: 'La Nord',
            ville: 'Hossegor',
            date_session: '2026-11-20',
            heure_debut: '08:00',
            heure_fin: '09:30',
            duree_minutes: 90,
            pollutions: [],
            symptomes: [],
            observations: null,
          },
        ],
      }),
    }))

    const { container } = render(<MonCarnet />)
    await screen.findByRole('heading', { level: 2, name: 'Mon bilan' })
    await screen.findByRole('table', { name: 'Temps d’exposition par mois' })

    verifierHierarchieTitres(container)
    verifierTableaux(container)
    expect(screen.getByLabelText('Pseudo')).toBeInTheDocument()
  })

  it('respecte la hiérarchie de titres et les tableaux sur Espace Surfrider', async () => {
    const statistiques = {
      periode: { du: '2026-01-01', au: '2026-12-04' },
      total_sessions: 2,
      surfeurs: 1,
      duree_totale_minutes: 120,
      signalements: 0,
      sessions_avec_symptomes: 0,
      par_mois: [{ mois: '2026-11', sessions: 2, minutes: 120 }],
      par_semaine: [{ semaine: '2026-11-16', sessions: 2, minutes: 120 }],
      par_spot: [{ ville: 'Hossegor', spot: 'La Nord', latitude: 43.67, longitude: -1.44, sessions: 2, minutes: 120 }],
      par_spot_mois: [{ ville: 'Hossegor', spot: 'La Nord', mois: '2026-11', sessions: 2, minutes: 120 }],
    }
    vi.stubGlobal('fetch', vi.fn(async (url) => ({
      ok: true,
      json: async () => (url.startsWith('/api/statistiques') ? statistiques : { signalements: [] }),
    })))

    const { container } = render(<EspaceSurfrider />)
    await screen.findByRole('heading', { level: 2, name: 'En chiffres' })
    await screen.findByRole('table', { name: 'Temps d’exposition par mois' })

    verifierHierarchieTitres(container)
    verifierTableaux(container)
  })

  it('respecte la hiérarchie de titres et les liens accessibles sur Qualité de l’eau', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          signalements: [
            {
              id: 's1',
              spot: 'La Gravière',
              ville: 'Hossegor',
              date_session: '2026-12-04',
              pollutions: ['dechets'],
              symptomes: [],
              observations: 'Bouteilles sur la plage',
            },
          ],
        }),
      }),
    )

    const { container } = render(<QualiteEau />)
    await screen.findByRole('heading', { level: 2, name: 'Derniers relevés' })

    verifierHierarchieTitres(container)
    expect(screen.getByRole('link', { name: 'Signaler ce que je vois' })).toHaveAttribute('href', '#/session?eau')
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('respecte la hiérarchie de titres et le texte alternatif du QR code sur Aide', () => {
    const { container } = render(<Aide />)
    verifierHierarchieTitres(container)
    const image = screen.getByRole('img')
    expect(image.getAttribute('alt')?.trim()).toBeTruthy()
    expect(image).toHaveAttribute('width', '240')
    expect(image).toHaveAttribute('height', '240')
    expect(image).toHaveAttribute('loading', 'lazy')
  })

  it('place le focus sur le bouton Passer et gère Échap sur Ouverture', () => {
    const onFin = vi.fn()
    render(<Ouverture onFin={onFin} />)

    const bouton = screen.getByRole('button', { name: 'Passer' })
    expect(bouton).toHaveFocus()
    expect(screen.getByRole('img', { name: 'Woovy' })).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onFin).toHaveBeenCalledTimes(1)
  })

  it('expose les libellés, boutons nommés et zones de statut sur RaconteSession et PartageSession', () => {
    const { container: c1 } = render(<RaconteSession preremplir={() => []} />)
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument()
    const champ = c1.querySelector('textarea[name="recit"]')
    expect(champ).toBeInTheDocument()
    expect(champ).toHaveAccessibleName()
    expect(c1.querySelector('[role="status"]')).toBeInTheDocument()
    expect(within(c1).getByRole('button')).toBeDisabled()

    const { container: c2 } = render(
      <PartageSession session={{ spot: 'La Gravière', duree_minutes: 90, date_session: '2026-12-04' }} />,
    )
    const boutonPartage = within(c2).getByRole('button', { name: 'Partager ma session' })
    expect(boutonPartage).toBeEnabled()
    expect(boutonPartage.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
    expect(c2.querySelector('[role="status"]')).toBeInTheDocument()
  })

  it('expose les repères ARIA principaux et le lien d’évitement sur App', async () => {
    render(<App />)
    await screen.findByRole('heading', { level: 1 })

    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenu')
    expect(screen.getByRole('navigation', { name: 'Navigation principale' })).toBeInTheDocument()
    expect(screen.getByRole('contentinfo', { name: 'Pied de page' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Aller au contenu' })).toHaveAttribute('href', '#contenu')
  })
})
