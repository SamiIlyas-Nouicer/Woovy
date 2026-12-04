import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import WebcamSpot from './WebcamSpot.jsx'

const SPOT = { ville: 'Biarritz', spot: 'Côte des Basques', latitude: 43.478, longitude: -1.567 }
const WEBCAM = {
  titre: 'Biarritz',
  image: 'https://imgproxy.windy.com/1/preview.jpg',
  largeur: 400,
  hauteur: 224,
  lien: 'https://www.windy.com/webcams/1',
}
const reponse = (corps, ok = true) => ({ ok, status: ok ? 200 : 502, json: async () => corps })
const voir = () => fireEvent.click(screen.getByRole('button', { name: 'Voir la webcam' }))

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => reponse({ webcam: WEBCAM })))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('WebcamSpot', () => {
  it('garde l’emplacement réservé sans clé Windy, sans rien charger', () => {
    render(<WebcamSpot spot={SPOT} disponible={false} />)

    expect(screen.getByRole('heading', { level: 2, name: 'Webcam en direct' })).toBeInTheDocument()
    expect(screen.getByText('Emplacement réservé à la webcam du spot. Elle arrive bientôt.')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('ne charge l’image qu’au clic, à sa taille d’origine, avec le lien vers Windy', async () => {
    render(<WebcamSpot spot={SPOT} disponible />)
    expect(fetch).not.toHaveBeenCalled()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()

    voir()
    expect(screen.getByRole('button', { name: 'Chargement…' })).toBeDisabled()

    const image = await screen.findByRole('img', { name: 'Webcam : Biarritz' })
    expect(fetch).toHaveBeenCalledWith('/api/webcam?latitude=43.478&longitude=-1.567', { method: 'GET' })
    expect(image).toHaveAttribute('src', WEBCAM.image)
    expect(image).toHaveAttribute('width', '400')
    expect(image).toHaveAttribute('height', '224')
    expect(screen.getByRole('link', { name: 'Voir sur Windy' })).toHaveAttribute('href', WEBCAM.lien)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it.each([
    ['aucune webcam n’est trouvée', reponse({ webcam: null })],
    ['Windy ne répond pas', reponse({ erreur: 'La webcam ne répond pas pour le moment.' }, false)],
  ])('prévient quand %s et laisse réessayer', async (cas, retour) => {
    fetch.mockResolvedValueOnce(retour)
    render(<WebcamSpot spot={SPOT} disponible />)

    voir()

    expect(await screen.findByRole('status')).toHaveTextContent('La webcam ne répond pas pour le moment.')
    expect(screen.getByRole('button', { name: 'Voir la webcam' })).toBeEnabled()
  })
})
