import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { lireMemoire } from './ma-session/formulaire.js'
import PuceSpot from '../composants/PuceSpot.jsx'
import Conditions from './Conditions.jsx'

// Le spot se choisit dans la puce de l'en-tête : on la rend avec l'écran.
const ecran = () => (
  <>
    <PuceSpot />
    <Conditions />
  </>
)

const ACTUEL = {
  heure: '2026-12-04T14:00',
  vagues_m: 1.52,
  vagues_direction: 299,
  vagues_periode_s: 11.3,
  houle_m: 1.5,
  houle_direction: 299,
  houle_periode_s: 9.4,
  eau_c: 15.1,
  niveau_mer_m: 0.6,
  air_c: 7.4,
  vent_noeuds: 7.1,
  vent_direction: 119,
  rafales_noeuds: 7.6,
  code_meteo: 3,
}

const CONDITIONS = {
  position: { latitude: 43.7, longitude: -1.46 },
  actuel: ACTUEL,
  heures: [ACTUEL, { ...ACTUEL, heure: '2026-12-04T15:00', niveau_mer_m: 1.1 }],
  source: { nom: 'Weather data by Open-Meteo.com', url: 'https://open-meteo.com/' },
}

const reponse = (corps, ok = true, status = 200) => ({ ok, status, json: async () => corps })

beforeEach(() => {
  localStorage.clear()
  globalThis.location.hash = '#/conditions'
  vi.stubGlobal('fetch', vi.fn(async () => reponse(CONDITIONS)))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Conditions', () => {
  it('affiche hauteur, période, vent, eau et marée du premier spot', async () => {
    const { container } = render(ecran())

    expect(screen.getByRole('heading', { level: 1, name: 'Conditions' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Chargement…')
    expect(await screen.findByText('Prévision pour 14 h')).toBeInTheDocument()

    expect(screen.getByLabelText('Spot choisi')).toHaveDisplayValue('La Gravière — Hossegor')
    expect(fetch).toHaveBeenCalledWith('/api/conditions?latitude=43.672&longitude=-1.444', { method: 'GET' })
    expect(screen.getByText('Hauteur').nextSibling).toHaveTextContent('1,5 m')
    expect(screen.getByText('Période').nextSibling).toHaveTextContent('9 s')
    expect(screen.getByText('Houle : ONO (299°)')).toBeInTheDocument()
    expect(container.querySelectorAll('.conditions-cartes dt svg')).toHaveLength(4)
    expect(screen.getByText('Vent').nextSibling).toHaveTextContent('7 nœuds')
    expect(screen.getByText('Couvert')).toBeInTheDocument()
    expect(screen.getByText('Eau').nextSibling).toHaveTextContent('15,1 °C')
    expect(screen.getByText('Marée montante')).toBeInTheDocument()
  })

  it('range la marée à côté des mesures, avec l’emplacement de la webcam', async () => {
    const { container } = render(ecran())
    await screen.findByText('Prévision pour 14 h')

    const cote = container.querySelector('.conditions-cote')
    expect(within(cote).getByText('Marée montante')).toBeInTheDocument()
    expect(within(cote).getByRole('heading', { level: 2, name: 'Webcam en direct' })).toBeInTheDocument()
    expect(within(cote).getByRole('heading', { level: 2, name: 'Courbe des marées' })).toBeInTheDocument()
  })

  it('mène au matériel conseillé pour le spot', async () => {
    render(ecran())

    expect(screen.getByRole('link', { name: 'Ton matériel pour ce spot' })).toHaveAttribute('href', '#/materiel')
    await screen.findByText('Prévision pour 14 h')
  })

  it('cite Open-Meteo avec un lien', async () => {
    render(ecran())

    expect(screen.getByRole('link', { name: 'Weather data by Open-Meteo.com' })).toHaveAttribute(
      'href',
      'https://open-meteo.com/',
    )
    await screen.findByText('Prévision pour 14 h')
  })

  it('part du spot de la dernière session et recharge quand on change de spot', async () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea', ville: 'Plomeur', spot: 'La Torche' }))
    render(ecran())
    const choix = screen.getByLabelText('Spot choisi')
    expect(choix).toHaveDisplayValue('La Torche — Plomeur')
    await screen.findByText('Prévision pour 14 h')

    fireEvent.change(choix, { target: { value: '5' } })

    expect(choix).toHaveDisplayValue('Côte des Basques — Biarritz')
    expect(screen.getByText('Côte des Basques — Biarritz', { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Chargement…')
    await screen.findByText('Prévision pour 14 h')
    expect(fetch).toHaveBeenLastCalledWith('/api/conditions?latitude=43.478&longitude=-1.567', { method: 'GET' })
  })

  it('« Démarrer ma session » ouvre Ma session avec le spot choisi, sans perdre le pseudo', async () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea', ville: 'Hossegor', spot: 'La Nord', activite: 'nage' }))
    render(ecran())
    fireEvent.change(screen.getByLabelText('Spot choisi'), { target: { value: '13' } })

    const bouton = screen.getByRole('link', { name: 'Démarrer ma session' })
    expect(bouton).toHaveAttribute('href', '#/session')
    fireEvent.click(bouton)

    expect(lireMemoire(localStorage)).toEqual({ pseudo: 'lea', ville: 'Plomeur', spot: 'La Torche', activite: 'nage' })
    await screen.findByText('Prévision pour 14 h')
  })

  it('affiche l’erreur et réessaie', async () => {
    fetch.mockResolvedValueOnce(reponse({ erreur: 'Les conditions sont indisponibles pour le moment.' }, false, 502))
    render(ecran())

    expect(await screen.findByRole('alert')).toHaveTextContent('Les conditions sont indisponibles pour le moment.')
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByText('Prévision pour 14 h')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('signale des conditions non disponibles quand Open-Meteo ne renvoie aucune heure', async () => {
    fetch.mockResolvedValueOnce(reponse({ ...CONDITIONS, actuel: null, heures: [] }))
    render(ecran())

    expect(await screen.findByText('Non disponible')).toBeInTheDocument()
    expect(screen.queryByText('Hauteur')).not.toBeInTheDocument()
  })
})

describe('Conditions : avant la session', () => {
  const heures = Array.from({ length: 14 }, (_, rang) => ({
    ...ACTUEL,
    heure: `2026-12-04T${String(8 + rang).padStart(2, '0')}:00`,
    vent_direction: rang === 2 ? null : 100,
    vent_noeuds: rang === 2 ? null : 7.1,
    houle_m: rang === 3 ? null : 1.5,
    niveau_mer_m: 0.5 + rang * 0.1,
  }))
  const riches = (modif = {}) => ({
    ...CONDITIONS,
    actuel: { ...heures[0], uv: 5.4, eau_c: 13.2 },
    heures,
    soleil: { lever: '2026-12-04T08:12', coucher: '2026-12-04T17:21' },
    pluie_48h_mm: 23.6,
    ...modif,
  })
  const servir = (corps) => vi.stubGlobal('fetch', vi.fn(async () => reponse(corps)))

  it('montre le meilleur créneau et les douze prochaines heures, l’heure actuelle en avant', async () => {
    servir(riches())
    render(ecran())

    const heros = document.querySelector('.heros')
    expect(await screen.findByText('Meilleur moment : 12 h – 15 h')).toBeInTheDocument()
    expect(document.querySelector('.heros')).toHaveTextContent(/Prévision pour 8 h.*1,5 m.*Période 9 s · Vent 7 nœuds.*Meilleur moment/)
    expect(heros).toBeNull()
    const bande = within(screen.getByRole('list', { name: 'Heure par heure' }))
    const lignes = bande.getAllByRole('listitem')
    expect(lignes).toHaveLength(12)
    expect(lignes[0]).toHaveAttribute('aria-current', 'time')
    expect(lignes[0]).toHaveTextContent(/Maintenant.*1,5 m.*7 nds E.*Marée : monte/)
    expect(within(lignes[0]).getByRole('img', { name: '5 sur 5' })).toHaveTextContent('★★★★★')
    expect(lignes[1]).not.toHaveAttribute('aria-current')
    expect(lignes[1]).toHaveTextContent('9 h')
    // Sans direction du vent : pas de flèche. Sans houle : pas d'étoiles.
    expect(lignes[2].querySelector('.bande-fleche')).toBeNull()
    expect(within(lignes[3]).queryByRole('img')).toBeNull()
  })

  it('donne le soleil, le rappel UV, la combinaison et l’alerte après la pluie', async () => {
    servir(riches())
    render(ecran())

    expect(await screen.findByText('Première lumière 8 h 12, dernière 17 h 21')).toBeInTheDocument()
    expect(screen.getByText('Indice UV 5')).toBeInTheDocument()
    expect(screen.getByText('Crème solaire minérale : protège-toi sans abîmer l’océan')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir la crème dans Mon matériel' })).toHaveAttribute('href', '#/materiel?produit=creme-solaire-demo')
    expect(screen.getByText('Combinaison 4/3')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Voir la combinaison dans Mon matériel' })).toHaveAttribute('href', '#/materiel?produit=combinaison-surf-demo')
    const alerte = within(screen.getByRole('note', { name: 'Eau après la pluie' }))
    expect(alerte.getByText(/^Il a beaucoup plu \(24 mm\)\. Les eaux de pluie/)).toBeInTheDocument()
    expect(alerte.getByRole('link', { name: 'Voir la qualité de l’eau' })).toHaveAttribute('href', '#/eau')
  })

  it('se tait quand il n’y a ni soleil, ni UV fort, ni eau connue, ni grosse pluie', async () => {
    servir(riches({ actuel: { ...heures[0], uv: 2, eau_c: null }, soleil: null, pluie_48h_mm: 4, heures: [] }))
    render(ecran())

    await screen.findByText('Prévision pour 8 h')
    expect(screen.queryByText(/Première lumière/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Indice UV/)).not.toBeInTheDocument()
    expect(screen.queryByText('Combinaison conseillée')).not.toBeInTheDocument()
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
    expect(screen.queryByText(/Meilleur moment/)).not.toBeInTheDocument()
  })

  it('retient le spot en favori d’un clic sur l’étoile', async () => {
    render(ecran())
    await screen.findByText('Prévision pour 14 h')

    fireEvent.click(screen.getByRole('button', { name: 'Ajouter ce spot aux favoris' }))
    expect(screen.getByRole('button', { name: 'Retirer ce spot des favoris' })).toHaveAttribute('aria-pressed', 'true')
    expect(JSON.parse(localStorage.getItem('woovy.favoris'))).toEqual(['Hossegor|La Gravière'])
  })

  it('choisit le spot le plus proche, ou s’excuse si la position est refusée ou absente', async () => {
    const geolocalisation = { getCurrentPosition: vi.fn((_ok, refus) => refus()) }
    vi.stubGlobal('navigator', { geolocation: geolocalisation })
    render(ecran())
    await screen.findByText('Prévision pour 14 h')
    const proche = () => fireEvent.click(screen.getByRole('button', { name: 'Spot le plus proche' }))

    proche()
    expect(screen.getByRole('status')).toHaveTextContent('Position indisponible. Choisis ton spot dans la liste.')

    geolocalisation.getCurrentPosition = vi.fn((ok) => ok({ coords: { latitude: 43.48, longitude: -1.56 } }))
    proche()
    expect(await screen.findByText('Côte des Basques — Biarritz', { selector: 'p' })).toBeInTheDocument()
    expect(screen.queryByText(/Position indisponible/)).not.toBeInTheDocument()

    vi.stubGlobal('navigator', {})
    proche()
    expect(screen.getByText(/Position indisponible/)).toBeInTheDocument()
  })
})
