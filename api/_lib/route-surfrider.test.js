// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import exporter from '../export.js'
import signalements from '../signalements.js'
import statistiques from '../statistiques.js'
import { lireSessions, lireSignalements } from './depot-surfrider.js'
import { obtenirClient } from './supabase.js'

vi.mock('./supabase.js', () => ({ obtenirClient: vi.fn(() => 'client-de-test') }))
vi.mock('./depot-surfrider.js', async (importer) => ({
  ...(await importer()),
  lireSessions: vi.fn(),
  lireSignalements: vi.fn(),
}))

const appeler = (fonction, chemin, methode = 'GET') =>
  fonction.fetch(new Request(`https://woovy.test${chemin}`, { method: methode }))

const SESSION = {
  id: 'abc',
  pseudo: 'lea',
  ville: 'Hossegor',
  spot: 'La Gravière',
  latitude: 43.672,
  longitude: -1.444,
  date_session: '2026-11-20',
  heure_debut: '08:15',
  heure_fin: '09:45',
  duree_minutes: 90,
  produits: [],
  pollutions: ['dechets'],
  symptomes: [],
  baigneurs: 2,
  pratiquants_nautiques: 0,
  bateaux_peche: 0,
  bateaux_loisir: 0,
  bateaux_voile: 0,
  observations: '=HYPERLIEN("x")',
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe('GET /api/statistiques', () => {
  it('calcule les statistiques de la période demandée', async () => {
    lireSessions.mockResolvedValue([SESSION])

    const reponse = await appeler(statistiques, '/api/statistiques?du=2026-11-01&au=2026-11-30&ville=Hossegor')

    expect(reponse.status).toBe(200)
    expect(reponse.headers.get('Cache-Control')).toBe('public, s-maxage=60')
    await expect(reponse.json()).resolves.toMatchObject({
      periode: { du: '2026-11-01', au: '2026-11-30' },
      total_sessions: 1,
      par_spot_mois: [{ spot: 'La Gravière', mois: '2026-11', minutes: 90 }],
    })
    expect(lireSessions).toHaveBeenCalledWith(
      'client-de-test',
      { du: '2026-11-01', au: '2026-11-30', ville: 'Hossegor', spot: null },
      expect.stringContaining('duree_minutes'),
    )
  })

  it('répond 400 sans toucher à la base pour une période invalide', async () => {
    const reponse = await appeler(statistiques, '/api/statistiques?du=hier')

    expect(reponse.status).toBe(400)
    await expect(reponse.json()).resolves.toEqual({
      erreur: 'Certains champs sont invalides.',
      champs: { du: 'Écris la date au format AAAA-MM-JJ.' },
    })
    expect(obtenirClient).not.toHaveBeenCalled()
  })

  it('répond 500 quand la base échoue', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    lireSessions.mockRejectedValue(new Error('base indisponible'))

    expect((await appeler(statistiques, '/api/statistiques')).status).toBe(500)
  })

  it('refuse les autres méthodes', async () => {
    const reponse = await appeler(statistiques, '/api/statistiques', 'POST')

    expect(reponse.status).toBe(405)
    expect(reponse.headers.get('Allow')).toBe('GET')
  })
})

describe('GET /api/signalements', () => {
  it('renvoie les signalements avec la limite demandée', async () => {
    lireSignalements.mockResolvedValue([{ id: 'abc', pollutions: ['dechets'] }])

    const reponse = await appeler(signalements, '/api/signalements?limite=10')

    expect(reponse.status).toBe(200)
    await expect(reponse.json()).resolves.toEqual({ signalements: [{ id: 'abc', pollutions: ['dechets'] }] })
    expect(lireSignalements).toHaveBeenCalledWith('client-de-test', { du: null, au: null, ville: null, spot: null, limite: 10 })
  })

  it('répond 400 pour une limite invalide', async () => {
    expect((await appeler(signalements, '/api/signalements?limite=0')).status).toBe(400)
    expect(lireSignalements).not.toHaveBeenCalled()
  })
})

describe('GET /api/export', () => {
  it('envoie toutes les sessions en CSV à télécharger', async () => {
    lireSessions.mockResolvedValue([SESSION])

    const reponse = await appeler(exporter, '/api/export')

    expect(reponse.status).toBe(200)
    expect(reponse.headers.get('Content-Type')).toBe('text/csv; charset=utf-8')
    expect(reponse.headers.get('Content-Disposition')).toBe('attachment; filename="sessions-surfrider.csv"')
    expect(lireSessions).toHaveBeenCalledWith('client-de-test', { du: null, au: null, ville: null, spot: null, pseudo: null })

    const octets = new Uint8Array(await reponse.clone().arrayBuffer())
    expect([...octets.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf])
    const [entete, ligne] = (await reponse.text()).replace(/^\uFEFF/, '').split('\r\n')
    expect(entete.startsWith('id;cree_le;pseudo;ville;spot')).toBe(true)
    expect(ligne).toContain(';Hossegor;La Gravière;43.672;-1.444;2026-11-20;08:15;09:45;90;')
    expect(ligne.endsWith(`;"'=HYPERLIEN(""x"")"`)).toBe(true)
  })

  it('n’envoie que les sessions du surfeur quand un pseudo est donné', async () => {
    lireSessions.mockResolvedValue([SESSION])

    const reponse = await appeler(exporter, '/api/export?pseudo=Lea_40')

    expect(reponse.headers.get('Content-Disposition')).toBe('attachment; filename="mes-sessions-woovy.csv"')
    expect(lireSessions).toHaveBeenCalledWith('client-de-test', { du: null, au: null, ville: null, spot: null, pseudo: 'lea_40' })
    expect((await reponse.text()).startsWith('\uFEFFid;cree_le;pseudo')).toBe(true)
  })

  it('répond 400 pour une période invalide', async () => {
    expect((await appeler(exporter, '/api/export?du=2026-05-01&au=2026-04-01')).status).toBe(400)
  })
})
