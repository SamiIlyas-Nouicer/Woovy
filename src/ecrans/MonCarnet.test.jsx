import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { dateDuJourParis } from '../../partage/session.js'
import MonCarnet from './MonCarnet.jsx'

const reponseJson = (corps, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } })

const aujourdhui = dateDuJourParis()
const VIDE = 'Aucune session pour l’instant'

const session = (id, modifs = {}) => ({
  id,
  pseudo: 'lea_40',
  ville: 'Hossegor',
  spot: 'La Nord',
  date_session: aujourdhui,
  heure_debut: '08:15:00',
  heure_fin: '09:45:00',
  duree_minutes: 90,
  pollutions: [],
  symptomes: [],
  observations: null,
  ...modifs,
})

const retenirPseudo = (pseudo) =>
  localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo, ville: 'Hossegor', spot: 'La Nord' }))

let faux

beforeEach(() => {
  localStorage.clear()
  faux = vi.fn()
  vi.stubGlobal('fetch', faux)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Mon carnet', () => {
  it('demande le pseudo quand aucun n’est retenu, sans appeler l’API', async () => {
    render(<MonCarnet />)

    expect(await screen.findByText('Entre ton pseudo pour retrouver tes sessions.')).toBeInTheDocument()
    // L'illustration d'accueil précède le champ du pseudo tant que le carnet n'est pas ouvert.
    const accueil = document.querySelector('.carnet-accueil')
    expect(accueil).toHaveAttribute('alt', '')
    expect(accueil.compareDocumentPosition(screen.getByLabelText('Pseudo')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Démarrer ma session' })).toHaveAttribute('href', '#/session')
    expect(faux).not.toHaveBeenCalled()
  })

  it('charge le carnet du pseudo retenu et affiche bilan et sessions', async () => {
    retenirPseudo('lea_40')
    faux.mockResolvedValue(
      reponseJson({
        sessions: [
          session('2', { pollutions: ['dechets', 'mousse'], symptomes: ['otite'], observations: 'Plastique sur la plage.' }),
          session('1', { ville: 'Biarritz', spot: 'Grande Plage', duree_minutes: 45 }),
        ],
      }),
    )

    render(<MonCarnet />)

    const bilan = within((await screen.findByRole('heading', { name: 'Mon bilan' })).closest('section'))
    expect(document.querySelector('.carnet-accueil')).toBeNull()
    expect(faux).toHaveBeenCalledWith('/api/sessions?pseudo=lea_40&limite=200', { method: 'GET' })
    expect(bilan.getByText('Sessions').nextElementSibling).toHaveTextContent('2')
    expect(bilan.getByText('Temps dans l’eau').nextElementSibling).toHaveTextContent('2 h 15')
    expect(bilan.getByText('Spots fréquentés').nextElementSibling).toHaveTextContent('2')

    expect(bilan.getByText('Semaines d’affilée').nextElementSibling).toHaveTextContent('1')
    expect(bilan.getByText('Ce mois-ci').nextElementSibling).toHaveTextContent('2 h 15')
    expect(bilan.getByText('Plus longue session').parentElement).toHaveTextContent(/1 h 30.*La Nord/)
    expect(bilan.getByText('Spot favori').parentElement).toHaveTextContent(/La Nord.*Hossegor|Grande Plage.*Biarritz/)
    expect(await screen.findByRole('img', { name: /^Minutes dans l’eau par semaine/ })).toBeInTheDocument()

    const liste = within(screen.getByRole('heading', { name: 'Mes sessions' }).closest('section'))
    const exporter = liste.getByRole('link', { name: 'Exporter mes sessions' })
    expect(exporter).toHaveAttribute('href', '/api/export?pseudo=lea_40')
    expect(exporter).toHaveAttribute('download')
    const cartes = liste.getAllByRole('listitem')
    expect(cartes).toHaveLength(2)
    expect(within(cartes[0]).getByRole('heading', { name: 'La Nord · Hossegor' })).toBeInTheDocument()
    expect(cartes[0]).toHaveTextContent('08:15 – 09:45')
    expect(cartes[0]).toHaveTextContent('1 h 30')
    expect(cartes[0]).toHaveTextContent('Pollution vue : Déchets, Mousse')
    expect(cartes[0]).toHaveTextContent('Symptômes : Otite')
    expect(cartes[0]).toHaveTextContent('Plastique sur la plage.')
    expect(cartes[1]).not.toHaveTextContent('Pollution vue')
    expect(cartes[1]).not.toHaveTextContent('Symptômes')

    expect(await screen.findByRole('img', { name: /Temps d’exposition/ })).toBeInTheDocument()
  })

  it('n’affiche pas de graphique quand toutes les sessions ont plus d’un an', async () => {
    retenirPseudo('lea_40')
    faux.mockResolvedValue(reponseJson({ sessions: [session('1', { date_session: '2020-06-01' })] }))

    render(<MonCarnet />)

    await screen.findByRole('heading', { name: 'Mes sessions' })
    expect(screen.queryByRole('heading', { name: 'Mon temps dans l’eau par mois' })).not.toBeInTheDocument()
  })

  it('invite à enregistrer une session quand le carnet est vide', async () => {
    retenirPseudo('nouveau')
    faux.mockResolvedValue(reponseJson({ sessions: [] }))

    render(<MonCarnet />)

    expect(await screen.findByRole('heading', { level: 2, name: VIDE })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Note ta première session' })).toHaveAttribute('href', '#/session')
    // L'illustration Brandak est décorative et chargée à la demande.
    const illustration = document.querySelector('.ecran-vide img')
    expect(illustration).toHaveAttribute('alt', '')
    expect(illustration).toHaveAttribute('loading', 'lazy')
    expect(screen.queryByRole('heading', { name: 'Mon bilan' })).not.toBeInTheDocument()
  })

  it('change de carnet quand on saisit un autre pseudo, et le retient', async () => {
    retenirPseudo('lea_40')
    faux.mockResolvedValue(reponseJson({ sessions: [] }))
    render(<MonCarnet />)
    await screen.findByRole('heading', { name: VIDE })

    fireEvent.change(screen.getByLabelText('Pseudo'), { target: { value: '  Tom_64 ' } })
    faux.mockResolvedValue(reponseJson({ sessions: [session('9', { pseudo: 'tom_64' })] }))
    fireEvent.click(screen.getByRole('button', { name: 'Voir mon carnet' }))

    await screen.findByRole('heading', { name: 'Mes sessions' })
    expect(faux).toHaveBeenLastCalledWith('/api/sessions?pseudo=tom_64&limite=200', { method: 'GET' })
    expect(JSON.parse(localStorage.getItem('woovy.surfeur'))).toEqual({ pseudo: 'tom_64', ville: 'Hossegor', spot: 'La Nord', activite: 'surf' })
  })

  it('propose de réessayer après une erreur', async () => {
    retenirPseudo('lea_40')
    faux.mockResolvedValueOnce(reponseJson({ erreur: 'Erreur du serveur. Réessaie dans un instant.' }, 500))
    faux.mockResolvedValueOnce(reponseJson({ sessions: [session('1')] }))
    render(<MonCarnet />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Erreur du serveur. Réessaie dans un instant.')
    fireEvent.click(screen.getByRole('button', { name: 'Réessayer' }))

    expect(await screen.findByRole('heading', { name: 'Mes sessions' })).toBeInTheDocument()
  })
})
