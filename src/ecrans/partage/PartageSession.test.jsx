import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { chargerLogo, creerCarte, partagerCarte } from './carte.js'
import PartageSession from './PartageSession.jsx'

vi.mock('./carte.js', () => ({ chargerLogo: vi.fn(), creerCarte: vi.fn(), partagerCarte: vi.fn() }))

const SESSION = { spot: 'Côte des Basques', duree_minutes: 90, date_session: '2026-12-04' }
const BLOB = new Blob(['png'])
const partager = () => fireEvent.click(screen.getByRole('button', { name: 'Partager ma session' }))

beforeEach(() => {
  vi.mocked(chargerLogo).mockReset().mockResolvedValue('logo')
  vi.mocked(creerCarte).mockReset().mockResolvedValue(BLOB)
  vi.mocked(partagerCarte).mockReset().mockResolvedValue('partage')
})

describe('PartageSession', () => {
  it('ne dessine la carte qu’au clic, puis la confie au partage', async () => {
    render(<PartageSession session={SESSION} />)
    expect(creerCarte).not.toHaveBeenCalled()

    partager()

    await waitFor(() => expect(partagerCarte).toHaveBeenCalledWith(BLOB, navigator, document))
    expect(creerCarte).toHaveBeenCalledWith(SESSION, { document, logo: 'logo' })
    await waitFor(() => expect(screen.getByRole('button', { name: 'Partager ma session' })).toBeEnabled())
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('prévient quand la carte a été téléchargée', async () => {
    vi.mocked(partagerCarte).mockResolvedValue('telechargement')
    render(<PartageSession session={SESSION} />)

    partager()

    expect(await screen.findByText('Carte enregistrée dans tes téléchargements.')).toBeInTheDocument()
  })

  it('signale un échec et laisse réessayer', async () => {
    vi.mocked(creerCarte).mockRejectedValue(new Error('Carte impossible à créer'))
    render(<PartageSession session={SESSION} />)

    partager()

    expect(await screen.findByText('Le partage n’a pas marché. Réessaie dans un instant.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Partager ma session' })).toBeEnabled()
  })
})
