import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import MaSession from '../MaSession.jsx'

const reponseJson = (corps, statut = 200) =>
  new Response(JSON.stringify(corps), { status: statut, headers: { 'Content-Type': 'application/json' } })

const RECIT = 'La Gravière à Hossegor, 1h30, un peu de mousse.'
const raconter = (texte) => fireEvent.change(screen.getByLabelText('Ta session en quelques mots'), { target: { value: texte } })
const bouton = () => screen.getByRole('button', { name: 'Remplir pour moi' })

let faux

beforeEach(() => {
  localStorage.clear()
  faux = vi.fn()
  vi.stubGlobal('fetch', faux)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('Raconte ta session', () => {
  it('affiche la zone de texte, l’astuce du micro et la note de confidentialité', () => {
    render(<MaSession />)

    expect(screen.getByRole('heading', { name: 'Raconte ta session' })).toBeInTheDocument()
    expect(screen.getByLabelText('Ta session en quelques mots')).toHaveAccessibleDescription(
      'Utilise le micro de ton clavier.',
    )
    expect(
      screen.getByText('Ton texte sert seulement à remplir le formulaire : il n’est pas gardé.'),
    ).toBeInTheDocument()
    expect(bouton()).toBeDisabled()
  })

  it('préremplit le formulaire avec la réponse de l’IA, sans l’envoyer', async () => {
    faux.mockResolvedValue(
      reponseJson({
        champs: { ville: 'Hossegor', spot: 'La Gravière', duree_minutes: 90, pollutions: ['mousse'] },
        source: 'ia',
      }),
    )
    render(<MaSession />)
    raconter(RECIT)
    fireEvent.click(bouton())

    expect(
      await screen.findByText(
        'Champs remplis : Ville, Spot, Pollution visible, Heure de début de baignade. Vérifie-les, puis enregistre ta session.',
      ),
    ).toHaveAttribute('role', 'status')
    expect(screen.getByLabelText('Ville')).toHaveValue('Hossegor')
    expect(screen.getByLabelText('Spot')).toHaveValue('La Gravière')
    expect(screen.getByText('01:30')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Mousse' })).toBeChecked()

    expect(faux).toHaveBeenCalledTimes(1)
    const [url, options] = faux.mock.calls[0]
    expect(url).toBe('/api/saisie')
    expect(JSON.parse(options.body)).toEqual({ texte: RECIT })
  })

  it('signale le repli sans IA', async () => {
    faux.mockResolvedValue(reponseJson({ champs: { spot: 'La Nord' }, source: 'regles' }))
    render(<MaSession />)
    raconter('La Nord')
    fireEvent.click(bouton())

    expect(await screen.findByText(/Remplissage simple, sans IA\.$/)).toBeInTheDocument()
    expect(screen.getByLabelText('Spot')).toHaveValue('La Nord')
  })

  it('le dit quand aucun champ n’est reconnu', async () => {
    faux.mockResolvedValue(reponseJson({ champs: {}, source: 'ia' }))
    render(<MaSession />)
    raconter('Belle journée')
    fireEvent.click(bouton())

    expect(await screen.findByText('Aucun champ reconnu. Ajoute le spot ou la durée, par exemple.')).toBeInTheDocument()
  })

  it('affiche une erreur sans toucher au formulaire quand l’API échoue', async () => {
    faux.mockResolvedValue(reponseJson({ erreur: 'Erreur du serveur. Réessaie dans un instant.' }, 500))
    render(<MaSession />)
    raconter(RECIT)
    fireEvent.click(bouton())

    expect(
      await screen.findByText('Le remplissage n’a pas marché. Remplis le formulaire à la main ou réessaie.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Spot')).toHaveValue('La Gravière')
    expect(bouton()).toBeEnabled()
  })

  it('montre l’envoi en cours', async () => {
    let repondre
    faux.mockReturnValue(new Promise((resoudre) => (repondre = resoudre)))
    render(<MaSession />)
    raconter(RECIT)
    fireEvent.click(bouton())

    expect(screen.getByRole('button', { name: 'Remplissage…' })).toBeDisabled()
    repondre(reponseJson({ champs: {}, source: 'regles' }))
    expect(await screen.findByRole('button', { name: 'Remplir pour moi' })).toBeEnabled()
  })
})
