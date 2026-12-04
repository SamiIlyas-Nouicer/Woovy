import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ListeSessions from '../carnet/ListeSessions.jsx'
import MaSession from '../MaSession.jsx'
import { creerCarte } from './carte.js'

vi.mock('./carte.js', () => ({
  chargerLogo: vi.fn(async () => null),
  creerCarte: vi.fn(async () => new Blob(['png'])),
  partagerCarte: vi.fn(async () => 'partage'),
}))

const saisir = (libelle, valeur) => fireEvent.change(screen.getByLabelText(libelle), { target: { value: valeur } })
const partager = (rang = 0) => fireEvent.click(screen.getAllByRole('button', { name: 'Partager ma session' })[rang])

beforeEach(() => {
  localStorage.clear()
  vi.mocked(creerCarte).mockClear()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('« Partager ma session »', () => {
  it('suit l’enregistrement, avec le spot, la durée et la date de la session', async () => {
    const reponse = { session: { pseudo: 'lea_40', ville: 'Hossegor', spot: 'La Nord' } }
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(reponse), { status: 201 })))
    render(<MaSession />)
    saisir('Pseudo', 'Lea_40')
    saisir('Ville', 'Hossegor')
    saisir('Spot', 'La Nord')
    saisir('Date', '2026-11-20')
    saisir('Heure de début de baignade', '08:15')
    saisir('Heure de fin de baignade', '09:45')
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer ma session' }))
    await screen.findByRole('button', { name: 'Enregistrer une autre session' })

    partager()

    await waitFor(() => expect(creerCarte).toHaveBeenCalled())
    expect(creerCarte.mock.calls[0][0]).toMatchObject({ spot: 'La Nord', duree_minutes: 90, date_session: '2026-11-20' })
  })

  it('est proposé pour chaque session du carnet', async () => {
    const session = (id, spot) => ({
      id,
      ville: 'Biarritz',
      spot,
      date_session: '2026-12-03',
      heure_debut: '10:00',
      heure_fin: '11:00',
      duree_minutes: 60,
      pollutions: [],
      symptomes: [],
      observations: '',
    })
    render(<ListeSessions sessions={[session(1, 'Grande Plage'), session(2, 'Côte des Basques')]} />)
    expect(screen.getAllByRole('button', { name: 'Partager ma session' })).toHaveLength(2)

    partager(1)

    await waitFor(() => expect(creerCarte).toHaveBeenCalled())
    expect(creerCarte.mock.calls[0][0]).toMatchObject({ id: 2, spot: 'Côte des Basques' })
  })
})
