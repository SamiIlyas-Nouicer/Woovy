import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MaSession from './MaSession.jsx'

const reponseJson = (corps, statut) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } })

const saisir = (libelle, valeur) => fireEvent.change(screen.getByLabelText(libelle), { target: { value: valeur } })
const MERCI = 'Merci ! Ta session est bien envoyée à Surfrider. Chaque réponse aide l’océan.'
const enregistrer = () => fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma session' }))

function remplirIdentite() {
  saisir('Pseudo', 'Lea_40')
  saisir('Ville', 'Hossegor')
  saisir('Spot', 'La Nord')
  saisir('Date', '2026-11-20')
  saisir('Heure de début de baignade', '08:15')
  saisir('Heure de fin de baignade', '09:45')
}

const replis = () => screen.getByText('Plus de détails (facultatif)').closest('details')

let faux

beforeEach(() => {
  localStorage.clear()
  faux = vi.fn()
  vi.stubGlobal('fetch', faux)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Ma session', () => {
  it('préremplit la date et les heures, pour une session d’une heure', () => {
    render(<MaSession />)

    expect(screen.getByLabelText('Date').value).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(screen.getByLabelText('Heure de début de baignade').value).toMatch(/^\d{2}:\d{2}$/)
    expect(screen.getByText('01:00')).toBeInTheDocument()
  })

  it('reprend le pseudo, la ville et le spot de la dernière session', () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea_40', ville: 'Biarritz', spot: 'Grande Plage' }))

    render(<MaSession />)

    expect(screen.getByLabelText('Pseudo')).toHaveValue('lea_40')
    expect(screen.getByLabelText('Ville')).toHaveValue('Biarritz')
    expect(screen.getByLabelText('Spot')).toHaveValue('Grande Plage')
  })

  it('recalcule la durée quand les heures changent', () => {
    render(<MaSession />)

    saisir('Heure de début de baignade', '23:30')
    saisir('Heure de fin de baignade', '00:15')
    expect(screen.getByText('00:45')).toBeInTheDocument()

    saisir('Heure de fin de baignade', '')
    expect(screen.getByText('--:--')).toBeInTheDocument()
  })

  it('signale les champs manquants sans appeler l’API', () => {
    render(<MaSession />)

    enregistrer()

    expect(screen.getByRole('alert')).toHaveTextContent('Vérifie les champs marqués.')
    const pseudo = screen.getByLabelText('Pseudo')
    expect(pseudo).toHaveAttribute('aria-invalid', 'true')
    expect(pseudo).toHaveAccessibleDescription(/Oups, il manque ce champ\./)
    expect(screen.getByLabelText('Date')).not.toHaveAttribute('aria-invalid')
    expect(faux).not.toHaveBeenCalled()
  })

  it('envoie la session avec les coordonnées du spot, puis remercie', async () => {
    faux.mockResolvedValue(reponseJson({ session: { id: 'abc', pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    expect(await screen.findByText(MERCI)).toHaveAttribute('role', 'status')
    const [chemin, options] = faux.mock.calls[0]
    expect(chemin).toBe('/api/sessions')
    expect(options.method).toBe('POST')
    expect(JSON.parse(options.body)).toMatchObject({
      pseudo: 'Lea_40',
      ville: 'Hossegor',
      spot: 'La Nord',
      latitude: 43.678,
      longitude: -1.446,
      date_session: '2026-11-20',
      heure_debut: '08:15',
      heure_fin: '09:45',
    })
    expect(JSON.parse(localStorage.getItem('woovy.surfeur'))).toEqual({ pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' })
  })

  it('bloque le bouton pendant l’envoi', async () => {
    let repondre
    faux.mockReturnValue(new Promise((resolve) => (repondre = resolve)))
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    expect(await screen.findByRole('button', { name: 'Enregistrement…' })).toBeDisabled()
    repondre(reponseJson({ session: { pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    await screen.findByText(MERCI)
  })

  it('propose une nouvelle session préremplie après un enregistrement', async () => {
    faux.mockResolvedValue(reponseJson({ session: { pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    render(<MaSession />)
    remplirIdentite()
    enregistrer()

    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer une autre session' }))

    expect(screen.getByLabelText('Pseudo')).toHaveValue('lea_40')
    expect(screen.getByLabelText('Spot')).toHaveValue('La Nord')
    expect(screen.queryByText(MERCI)).not.toBeInTheDocument()
  })

  it('affiche les erreurs renvoyées par l’API et garde la saisie', async () => {
    faux.mockResolvedValue(
      reponseJson({ erreur: 'Certains champs sont invalides.', champs: { date_session: 'La date ne peut pas être dans le futur.' } }, 400),
    )
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    expect(await screen.findByRole('alert')).toHaveTextContent('Certains champs sont invalides.')
    expect(screen.getByLabelText('Date')).toHaveAccessibleDescription('La date ne peut pas être dans le futur.')
    expect(screen.getByLabelText('Pseudo')).toHaveValue('Lea_40')
    expect(screen.getByRole('button', { name: 'Enregistrer ma session' })).toBeEnabled()
  })

  it('affiche un message quand le réseau est coupé', async () => {
    faux.mockRejectedValue(new TypeError('Failed to fetch'))
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Un souci est survenu. Réessaie dans un instant.'))
  })

  it('suggère les villes et les spots connus', () => {
    const { container } = render(<MaSession />)
    saisir('Ville', 'Hossegor')

    const spot = screen.getByLabelText('Spot')
    const suggestions = [...container.querySelectorAll(`#${CSS.escape(spot.getAttribute('list'))} option`)]

    expect(suggestions.map((option) => option.value)).toEqual(['La Gravière', 'La Nord'])
  })
})

describe('Ma session : fréquentation, produits et milieu', () => {
  const cliquer = (nom) => fireEvent.click(screen.getByRole('button', { name: nom }))
  const cocher = (nom) => fireEvent.click(screen.getByRole('checkbox', { name: nom }))

  it('affiche tous les champs de la fiche Surfrider', () => {
    render(<MaSession />)

    const frequentation = within(screen.getByRole('group', { name: 'Fréquentation sur le spot' }))
    for (const compteur of ['Baigneurs', 'Pratiquants nautiques', 'De pêche', 'De loisir', 'À voiles']) {
      expect(frequentation.getByLabelText(compteur)).toHaveValue(0)
    }
    expect(frequentation.getByRole('group', { name: 'Bateaux' })).toBeInTheDocument()

    const produits = within(screen.getByRole('group', { name: 'Produits utilisés aujourd’hui' }))
    expect(produits.getAllByRole('checkbox').map((caseACocher) => caseACocher.parentElement.textContent)).toEqual([
      'Crème solaire',
      'Parfum ou déodorant',
      'Crème hydratante',
      'Maquillage',
      'Essence',
      'Cigarette',
      'Engrais / pesticides',
      'Peintures',
      'Autre',
    ])
  })

  it('garde l’essentiel en haut et range le reste sous « Plus de détails »', () => {
    const { container } = render(<MaSession />)

    const essentiel = within(container.querySelector('.session-essentiel'))
    expect(essentiel.getByRole('group', { name: 'Combien de temps ?' })).toBeInTheDocument()
    expect(essentiel.getByRole('group', { name: /^Qualité de l’eau/ })).toBeInTheDocument()
    // Le pseudo ne coupe plus le parcours : il est rangé avec le reste de la fiche.
    expect(essentiel.queryByLabelText('Pseudo')).not.toBeInTheDocument()
    expect(within(container.querySelector('.session-details')).getByLabelText('Pseudo')).toBeInTheDocument()
    expect(essentiel.getByRole('heading', { name: 'Raconte ta session' })).toBeInTheDocument()
    expect(screen.getByText('30 sec')).toBeInTheDocument()

    const details = within(replis())
    expect(replis()).not.toHaveAttribute('open')
    for (const groupe of ['Activité', 'Fréquentation sur le spot', 'Produits utilisés aujourd’hui', 'Symptômes après la session']) {
      expect(details.getByRole('group', { name: groupe })).toBeInTheDocument()
    }
    for (const champ of ['Ville', 'Spot', 'Date', 'Heure de début de baignade', 'Heure de fin de baignade', 'Remarques']) {
      expect(details.getByLabelText(champ)).toBeInTheDocument()
    }
  })

  it('range le pseudo déjà retenu dans les détails', () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea_40' }))
    render(<MaSession />)

    expect(within(replis()).getByLabelText('Pseudo')).toHaveValue('lea_40')
  })

  it('part du premier spot quand aucun lieu n’est retenu', () => {
    render(<MaSession />)

    expect(screen.getByLabelText('Ville')).toHaveValue('Hossegor')
    expect(screen.getByLabelText('Spot')).toHaveValue('La Gravière')
  })

  it('règle la durée d’une pastille : fin maintenant, début d’autant plus tôt', () => {
    vi.useFakeTimers({ now: new Date('2026-12-04T10:00:00Z') })
    render(<MaSession />)
    const temps = within(screen.getByRole('group', { name: 'Combien de temps ?' }))
    expect(temps.getAllByRole('radio').map((radio) => radio.parentElement.textContent)).toEqual(['45 min', '1 h', '1 h 30', '2 h+'])
    expect(temps.getByRole('radio', { name: '1 h' })).toBeChecked()

    vi.setSystemTime(new Date('2026-12-04T10:30:00Z'))
    fireEvent.click(temps.getByRole('radio', { name: '1 h 30' }))

    expect(screen.getByLabelText('Heure de début de baignade')).toHaveValue('10:00')
    expect(screen.getByLabelText('Heure de fin de baignade')).toHaveValue('11:30')
    expect(screen.getByLabelText('Date')).toHaveValue('2026-12-04')
    expect(screen.getByText('Aujourd’hui · 10:00 – 11:30')).toBeInTheDocument()

    saisir('Heure de début de baignade', '10:10')
    expect(temps.queryByRole('radio', { checked: true })).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  it('note la qualité de l’eau en pastilles avec icônes', () => {
    render(<MaSession />)
    const eau = screen.getByRole('group', { name: /^Qualité de l’eau/ })

    expect(within(eau).getAllByRole('checkbox')).toHaveLength(6)
    expect(eau.querySelectorAll('svg')).toHaveLength(6)
    cocher('Mousse')
    expect(within(eau).getByRole('checkbox', { name: 'Mousse' })).toBeChecked()
  })

  it('règle un compteur avec les boutons et la saisie, sans passer sous zéro', () => {
    render(<MaSession />)
    const baigneurs = screen.getByLabelText('Baigneurs')

    expect(screen.getByRole('button', { name: 'Diminuer : Baigneurs' })).toBeDisabled()
    cliquer('Augmenter : Baigneurs')
    cliquer('Augmenter : Baigneurs')
    cliquer('Diminuer : Baigneurs')
    expect(baigneurs).toHaveValue(1)

    fireEvent.change(baigneurs, { target: { value: '25' } })
    expect(baigneurs).toHaveValue(25)

    fireEvent.change(baigneurs, { target: { value: '99999' } })
    expect(baigneurs).toHaveValue(9999)
    expect(screen.getByRole('button', { name: 'Augmenter : Baigneurs' })).toBeDisabled()
  })

  it('demande de préciser le produit « Autre » seulement quand il est coché', () => {
    render(<MaSession />)
    expect(screen.queryByLabelText('Précise le produit')).not.toBeInTheDocument()

    cocher('Autre')
    expect(screen.getByLabelText('Précise le produit')).toBeInTheDocument()

    remplirIdentite()
    enregistrer()
    expect(screen.getByLabelText('Précise le produit')).toHaveAccessibleDescription('Oups, il manque ce champ.')
    expect(faux).not.toHaveBeenCalled()

    cocher('Autre')
    expect(screen.queryByLabelText('Précise le produit')).not.toBeInTheDocument()
  })

  it('choisit l’activité d’une touche, surf par défaut', () => {
    render(<MaSession />)

    const activite = screen.getByRole('group', { name: 'Activité' })
    expect(within(activite).getAllByRole('radio')).toHaveLength(7)
    expect(within(activite).getByRole('radio', { name: 'Surf' })).toBeChecked()
  })

  it('garde ouverte la partie repliée que le surfeur a dépliée', () => {
    render(<MaSession />)
    const repli = replis()

    repli.open = true
    fireEvent(repli, new Event('toggle'))
    cocher('Otite')

    expect(repli).toHaveAttribute('open')
  })

  it('ouvre les détails quand un de leurs champs est en erreur', async () => {
    faux.mockResolvedValue(
      reponseJson({ erreur: 'Certains champs sont invalides.', champs: { observations: 'Ce texte est trop long.' } }, 400),
    )
    render(<MaSession />)
    remplirIdentite()

    enregistrer()

    await screen.findByRole('alert')
    expect(replis()).toHaveAttribute('open')
    expect(screen.getByLabelText('Remarques')).toHaveAccessibleDescription('Ce texte est trop long.')
  })

  it('reprend l’activité de la dernière session', () => {
    localStorage.setItem('woovy.surfeur', JSON.stringify({ pseudo: 'lea_40', activite: 'paddle' }))

    render(<MaSession />)

    expect(screen.getByRole('radio', { name: 'Stand up paddle' })).toBeChecked()
  })

  it('envoie la fréquentation, les produits et les observations', async () => {
    faux.mockResolvedValue(reponseJson({ session: { pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }, 201))
    render(<MaSession />)
    remplirIdentite()

    cliquer('Augmenter : Baigneurs')
    cliquer('Augmenter : De pêche')
    cliquer('Augmenter : De pêche')
    cocher('Crème solaire')
    cocher('Autre')
    saisir('Précise le produit', 'wax')
    fireEvent.click(screen.getByRole('radio', { name: 'Bodyboard' }))
    cocher('Déchets')
    cocher('Mousse')
    cocher('Mousse')
    cocher('Otite')
    saisir('Remarques', 'Plastique sur la laisse de mer.')
    enregistrer()

    await screen.findByText(MERCI)
    expect(JSON.parse(faux.mock.calls[0][1].body)).toMatchObject({
      activite: 'bodyboard',
      baigneurs: 1,
      pratiquants_nautiques: 0,
      bateaux_peche: 2,
      bateaux_loisir: 0,
      bateaux_voile: 0,
      produits: ['creme_solaire', 'autre'],
      produit_autre: 'wax',
      pollutions: ['dechets'],
      symptomes: ['otite'],
      observations: 'Plastique sur la laisse de mer.',
    })
  })
})
