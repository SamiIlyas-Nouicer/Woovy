// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { enregistrerSession, listerSessions, versSession } from './depot-sessions.js'

function fauxClientEcriture(resultat) {
  const single = vi.fn().mockResolvedValue(resultat)
  const select = vi.fn(() => ({ single }))
  const insert = vi.fn(() => ({ select }))
  const from = vi.fn(() => ({ insert }))
  return { client: { from }, from, insert }
}

// Chaîne select().eq().order()…limit() du client Supabase.
function fauxClientLecture(resultat) {
  const requete = {
    select: vi.fn(() => requete),
    eq: vi.fn(() => requete),
    order: vi.fn(() => requete),
    limit: vi.fn().mockResolvedValue(resultat),
  }
  const from = vi.fn(() => requete)
  return { client: { from }, from, requete }
}

describe('versSession', () => {
  it('ramène les heures au format HH:MM', () => {
    expect(versSession({ id: 'a', heure_debut: '08:15:00', heure_fin: '09:45:00' })).toEqual({
      id: 'a',
      heure_debut: '08:15',
      heure_fin: '09:45',
    })
  })

  it('laisse une heure déjà au bon format', () => {
    expect(versSession({ heure_debut: '08:15', heure_fin: '09:45' })).toEqual({
      heure_debut: '08:15',
      heure_fin: '09:45',
    })
  })
})

describe('enregistrerSession', () => {
  it('insère dans la table sessions et renvoie la ligne créée', async () => {
    const ligne = { id: 'abc', pseudo: 'lea', heure_debut: '08:15:00', heure_fin: '09:45:00' }
    const { client, from, insert } = fauxClientEcriture({ data: ligne, error: null })

    await expect(enregistrerSession(client, { pseudo: 'lea' })).resolves.toEqual({
      id: 'abc',
      pseudo: 'lea',
      heure_debut: '08:15',
      heure_fin: '09:45',
    })
    expect(from).toHaveBeenCalledWith('sessions')
    expect(insert).toHaveBeenCalledWith({ pseudo: 'lea' })
  })

  it('lève une erreur quand la base refuse', async () => {
    const { client } = fauxClientEcriture({ data: null, error: { message: 'violation de contrainte' } })

    await expect(enregistrerSession(client, {})).rejects.toThrow('violation de contrainte')
  })
})

describe('listerSessions', () => {
  it('lit les sessions du pseudo, les plus récentes d’abord, dans la limite demandée', async () => {
    const lignes = [{ id: '2', heure_debut: '17:00:00', heure_fin: '18:30:00' }]
    const { client, from, requete } = fauxClientLecture({ data: lignes, error: null })

    await expect(listerSessions(client, { pseudo: 'lea', limite: 20 })).resolves.toEqual([
      { id: '2', heure_debut: '17:00', heure_fin: '18:30' },
    ])
    expect(from).toHaveBeenCalledWith('sessions')
    expect(requete.eq).toHaveBeenCalledWith('pseudo', 'lea')
    expect(requete.order.mock.calls).toEqual([
      ['date_session', { ascending: false }],
      ['heure_debut', { ascending: false }],
      ['cree_le', { ascending: false }],
    ])
    expect(requete.limit).toHaveBeenCalledWith(20)
  })

  it('renvoie une liste vide pour un pseudo sans session', async () => {
    const { client } = fauxClientLecture({ data: [], error: null })

    await expect(listerSessions(client, { pseudo: 'inconnu', limite: 50 })).resolves.toEqual([])
  })

  it('lève une erreur quand la base échoue', async () => {
    const { client } = fauxClientLecture({ data: null, error: { message: 'délai dépassé' } })

    await expect(listerSessions(client, { pseudo: 'lea', limite: 50 })).rejects.toThrow('délai dépassé')
  })
})
