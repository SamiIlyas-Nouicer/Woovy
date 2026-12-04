import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import EspaceSurfrider from './EspaceSurfrider.jsx'

// Leaflet a besoin d'un vrai navigateur : la carte a ses propres tests.
vi.mock('./surfrider/CarteSpots.jsx', () => ({
  default: ({ spots }) => <div data-testid="carte">{spots.map(({ spot }) => spot).join(', ')}</div>,
}))

const STATISTIQUES = {
  periode: { du: '2026-01-01', au: '2026-12-04' },
  total_sessions: 3,
  surfeurs: 2,
  duree_totale_minutes: 185,
  duree_moyenne_minutes: 62,
  signalements: 1,
  sessions_avec_symptomes: 2,
  par_semaine: [
    { semaine: '2026-11-16', sessions: 2, minutes: 140 },
    { semaine: '2026-11-30', sessions: 1, minutes: 45 },
  ],
  par_mois: [{ mois: '2026-11', sessions: 3, minutes: 185 }],
  par_spot: [
    { ville: 'Hossegor', spot: 'La Gravière', latitude: 43.672, longitude: -1.444, sessions: 2, minutes: 140 },
    { ville: 'Anglet', spot: 'Spot secret', latitude: null, longitude: null, sessions: 1, minutes: 45 },
  ],
  par_spot_mois: [
    { ville: 'Anglet', spot: 'Spot secret', mois: '2026-11', sessions: 1, minutes: 45 },
    { ville: 'Hossegor', spot: 'La Gravière', mois: '2026-11', sessions: 2, minutes: 140 },
  ],
  produits: [],
  pollutions: [],
  frequentation_moyenne: {},
}

const SIGNALEMENT = {
  id: 'abc',
  date_session: '2026-11-20',
  ville: 'Hossegor',
  spot: 'La Gravière',
  latitude: 43.672,
  longitude: -1.444,
  pollutions: ['dechets', 'hydrocarbures'],
  observations: '<b>Plastique</b> partout',
}

function repondre(statistiques = STATISTIQUES, signalements = [SIGNALEMENT]) {
  return vi.fn(async (adresse) => ({
    ok: true,
    json: async () => (adresse.startsWith('/api/statistiques') ? statistiques : { signalements }),
  }))
}

beforeEach(() => {
  vi.stubGlobal('fetch', repondre())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('EspaceSurfrider', () => {
  it('propose l’export CSV, sans borne de date tant qu’aucune période courte n’est choisie', async () => {
    render(<EspaceSurfrider />)

    const lien = screen.getByRole('link', { name: 'Exporter en CSV' })
    expect(lien).toHaveAttribute('href', '/api/export')
    expect(lien).toHaveAttribute('download')
    await screen.findByRole('heading', { name: 'En chiffres' })
  })

  it('affiche les quatre tuiles de la période', async () => {
    render(<EspaceSurfrider />)

    expect(await screen.findByText('Du 1 janvier 2026 au 4 décembre 2026')).toBeInTheDocument()
    const chiffres = within(screen.getByRole('heading', { name: 'En chiffres' }).closest('section'))
    expect(chiffres.getByText('Sessions').nextSibling).toHaveTextContent('3')
    expect(chiffres.getByText('Heures à l’eau').nextSibling).toHaveTextContent('3 h')
    expect(chiffres.getByText('Signalements').nextSibling).toHaveTextContent('1')
    expect(chiffres.getByText('Symptômes').nextSibling).toHaveTextContent('2')
    expect(fetch).toHaveBeenCalledWith('/api/statistiques', { method: 'GET' })
    expect(fetch).toHaveBeenCalledWith('/api/signalements', { method: 'GET' })
  })

  it('filtre par spot et par période', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-04T10:00:00Z'), toFake: ['Date'] })
    render(<EspaceSurfrider />)
    await screen.findByRole('heading', { name: 'En chiffres' })
    const filtres = within(document.querySelector('.surfrider-filtres'))
    expect(filtres.getByLabelText('Période')).toHaveDisplayValue('12 derniers mois')

    fireEvent.change(filtres.getByLabelText('Spot'), { target: { value: '5' } })
    fireEvent.change(filtres.getByLabelText('Période'), { target: { value: '30j' } })
    // L'export reprend les filtres choisis.
    expect(screen.getByRole('link', { name: 'Exporter en CSV' })).toHaveAttribute(
      'href',
      '/api/export?du=2026-11-05&ville=Biarritz&spot=C%C3%B4te+des+Basques',
    )

    const requete = '?du=2026-11-05&ville=Biarritz&spot=C%C3%B4te+des+Basques'
    expect(fetch).toHaveBeenCalledWith(`/api/statistiques${requete}`, { method: 'GET' })
    expect(fetch).toHaveBeenCalledWith(`/api/signalements${requete}`, { method: 'GET' })
    await screen.findByRole('heading', { name: 'En chiffres' })

    fireEvent.change(filtres.getByLabelText('Spot'), { target: { value: '' } })
    expect(fetch).toHaveBeenLastCalledWith('/api/signalements?du=2026-11-05', { method: 'GET' })
    await screen.findByRole('heading', { name: 'En chiffres' })
    vi.useRealTimers()
  })

  it('groupe la carte et les graphiques, avec les signalements à part', async () => {
    const { container } = render(<EspaceSurfrider />)
    await screen.findByTestId('carte')

    const grille = within(container.querySelector('.surfrider-grille'))
    for (const titre of ['Carte du littoral', 'Sessions par semaine', 'Temps moyen à l’eau', 'Temps d’exposition par mois']) {
      expect(grille.getByRole('heading', { level: 2, name: titre })).toBeInTheDocument()
    }
    expect(grille.queryByRole('heading', { name: 'Derniers signalements' })).not.toBeInTheDocument()
  })

  it('trace les sessions par semaine en courbe et le temps moyen en barres', async () => {
    const { container } = render(<EspaceSurfrider />)

    const courbe = await screen.findByRole('img', { name: /^Sessions par semaine, semaine par semaine\./ })
    expect(courbe).toHaveAccessibleName(expect.stringContaining('16/11 : 2 ; 23/11 : 0 ; 30/11 : 1'))
    expect(courbe.querySelectorAll('circle')).toHaveLength(8)
    expect(courbe.querySelector('.semaines-trace')).toBeInTheDocument()

    const barres = await screen.findByRole('img', { name: /^Temps moyen à l’eau, semaine par semaine\./ })
    expect(barres).toHaveAccessibleName(expect.stringContaining('16/11 : 70 min ; 23/11 : 0 min ; 30/11 : 45 min'))
    expect(barres.querySelectorAll('rect')).toHaveLength(8)
    expect(container.querySelectorAll('.semaines-derniere')).toHaveLength(2)
  })

  it('place sur la carte les seuls spots qui ont une position, et cite les autres', async () => {
    render(<EspaceSurfrider />)

    expect(await screen.findByTestId('carte')).toHaveTextContent(/^La Gravière$/)
    expect(screen.getByText('Spots sans position connue : Spot secret (Anglet)')).toBeInTheDocument()
  })

  it('montre le temps d’exposition par mois, puis pour un seul spot', async () => {
    render(<EspaceSurfrider />)

    const section = (await screen.findByRole('heading', { name: 'Temps d’exposition par mois' })).closest('section')
    const tableau = await within(section).findByRole('table', { name: 'Temps d’exposition par mois' })
    const ligneNovembre = () => within(tableau).getByRole('row', { name: /nov\. 2026/ })
    expect(ligneNovembre()).toHaveTextContent('3 h 05')

    fireEvent.change(within(section).getByLabelText('Spot'), {
      target: { value: JSON.stringify(['Anglet', 'Spot secret']) },
    })

    expect(ligneNovembre()).toHaveTextContent('45 min')
  })

  it('range les derniers signalements en tableau, sans interpréter le texte saisi', async () => {
    render(<EspaceSurfrider />)

    const tableau = await screen.findByRole('table', { name: 'Derniers signalements' })
    expect(within(tableau).getAllByRole('columnheader').map((cellule) => cellule.textContent)).toEqual(['Spot', 'Constat', 'Date'])
    const ligne = within(tableau).getByRole('row', { name: /La Gravière \(Hossegor\)/ })
    expect(within(ligne).getByText('20/11')).toHaveAttribute('dateTime', '2026-11-20')
    expect(within(ligne).getByText('Déchets')).toBeInTheDocument()
    expect(within(ligne).getByText('Hydrocarbures')).toBeInTheDocument()
    expect(within(ligne).getByText('<b>Plastique</b> partout')).toBeInTheDocument()
  })

  it('affiche un code de pollution inconnu tel quel, sans remarque vide', async () => {
    vi.stubGlobal('fetch', repondre(STATISTIQUES, [{ ...SIGNALEMENT, pollutions: ['microplastiques'], observations: '' }]))
    const { container } = render(<EspaceSurfrider />)

    expect(await screen.findByText('microplastiques')).toBeInTheDocument()
    expect(container.querySelector('.signalement-remarque')).not.toBeInTheDocument()
  })

  it('l’indique quand il n’y a ni session ni signalement', async () => {
    const vide = { ...STATISTIQUES, total_sessions: 0, par_spot: [], par_mois: [], par_spot_mois: [], par_semaine: [] }
    vi.stubGlobal('fetch', repondre(vide, []))

    render(<EspaceSurfrider />)

    expect(await screen.findByText('Pas encore de données pour cette période.')).toBeInTheDocument()
    expect(screen.getByText('Aucune pollution signalée pour l’instant.')).toBeInTheDocument()
    expect(screen.queryByTestId('carte')).not.toBeInTheDocument()
  })

  it('signale une erreur et permet de réessayer', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ erreur: 'Erreur du serveur. Réessaie dans un instant.' }) }))
    render(<EspaceSurfrider />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Erreur du serveur. Réessaie dans un instant.')

    vi.stubGlobal('fetch', repondre())
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('Du 1 janvier 2026 au 4 décembre 2026')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
