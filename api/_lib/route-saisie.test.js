// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import saisie from '../saisie.js'

const RECIT = 'Session à la Gravière, 1h30, beaucoup de mousse.'
const reponseClaude = (texte) => Response.json({ stop_reason: 'end_turn', content: [{ type: 'text', text: texte }] })

const demander = (corps, methode = 'POST') =>
  saisie.fetch(
    new Request('https://woovy.test/api/saisie', {
      method: methode,
      headers: { 'content-type': 'application/json' },
      body: methode === 'POST' ? JSON.stringify(corps) : undefined,
    }),
  )

let envoyer
let journal

beforeEach(() => {
  journal = vi.spyOn(console, 'error').mockImplementation(() => {})
  envoyer = vi.fn()
  vi.stubGlobal('fetch', envoyer)
  vi.stubEnv('ANTHROPIC_API_KEY', 'cle-test')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('POST /api/saisie', () => {
  it('renvoie les champs proposés par Claude, validés', async () => {
    envoyer.mockResolvedValue(
      reponseClaude('{"ville":"Hossegor","spot":"La Gravière","duree_minutes":90,"pollutions":["mousse"]}'),
    )

    const reponse = await demander({ texte: RECIT })

    expect(reponse.status).toBe(200)
    await expect(reponse.json()).resolves.toEqual({
      champs: { ville: 'Hossegor', spot: 'La Gravière', duree_minutes: 90, pollutions: ['mousse'] },
      source: 'ia',
    })
    expect(envoyer.mock.calls[0][1].headers['x-api-key']).toBe('cle-test')
  })

  it('retire les champs inconnus ou invalides proposés par Claude', async () => {
    envoyer.mockResolvedValue(
      reponseClaude('{"spot":"La Nord","pseudo":"pirate","activite":"ski","pollutions":["petrole"],"meteo":"beau"}'),
    )

    await expect((await demander({ texte: RECIT })).json()).resolves.toEqual({
      champs: { ville: 'Hossegor', spot: 'La Nord' },
      source: 'ia',
    })
  })

  it('se replie sur les règles sans clé, sans appeler Claude', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', '')

    await expect((await demander({ texte: RECIT })).json()).resolves.toEqual({
      champs: { ville: 'Hossegor', spot: 'La Gravière', duree_minutes: 90 },
      source: 'regles',
    })
    expect(envoyer).not.toHaveBeenCalled()
  })

  it.each([
    ['une erreur', () => Response.json({ type: 'error' }, { status: 529 })],
    ['une réponse sans JSON', () => reponseClaude('Je ne sais pas.')],
  ])('se replie sur les règles après %s, sans journaliser le récit', async (_cas, reponse) => {
    envoyer.mockResolvedValue(reponse())

    await expect((await demander({ texte: RECIT })).json()).resolves.toMatchObject({ source: 'regles' })
    expect(journal).toHaveBeenCalled()
    expect(JSON.stringify(journal.mock.calls)).not.toContain('Gravière')
  })

  it('se replie sur les règles quand le réseau tombe', async () => {
    envoyer.mockRejectedValue(new Error('réseau'))
    await expect((await demander({ texte: RECIT })).json()).resolves.toMatchObject({ source: 'regles' })
  })

  it.each([
    [{}, 'Oups, il manque ce champ.'],
    [{ texte: '   ' }, 'Oups, il manque ce champ.'],
    [{ texte: 42 }, 'Oups, il manque ce champ.'],
    [{ texte: 'x'.repeat(501) }, 'Ce texte est trop long.'],
  ])('répond 400 pour %j', async (corps, message) => {
    const reponse = await demander(corps)

    expect(reponse.status).toBe(400)
    await expect(reponse.json()).resolves.toEqual({ erreur: 'Certains champs sont invalides.', champs: { texte: message } })
    expect(envoyer).not.toHaveBeenCalled()
  })

  it('accepte un récit de 500 caractères', async () => {
    vi.stubEnv('ANTHROPIC_API_KEY', '')
    expect((await demander({ texte: 'x'.repeat(500) })).status).toBe(200)
  })

  it('refuse les autres méthodes', async () => {
    const reponse = await demander(null, 'GET')
    expect(reponse.status).toBe(405)
    expect(reponse.headers.get('Allow')).toBe('POST')
  })
})
