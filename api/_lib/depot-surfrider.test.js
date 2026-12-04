// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { COLONNES_STATISTIQUES, TAILLE_PAGE, lireSessions, lireSignalements } from './depot-surfrider.js'

/**
 * Faux client Supabase : chaque appel de méthode est noté, et « await » sur la
 * requête renvoie la réponse suivante de la liste.
 */
function fauxClient(...reponses) {
  const appels = []
  const requete = new Proxy(
    {},
    {
      get(_cible, methode) {
        if (methode === 'then') {
          const reponse = reponses.shift()
          return (resoudre) => resoudre(reponse)
        }
        return (...args) => {
          appels.push([methode, ...args])
          return requete
        }
      },
    },
  )
  return { client: { from: (table) => (appels.push(['from', table]), requete) }, appels }
}

const lignes = (nombre) => Array.from({ length: nombre }, (_, i) => ({ id: String(i) }))

describe('lireSessions', () => {
  it('lit les colonnes demandées avec les filtres donnés, de la plus ancienne à la plus récente', async () => {
    const { client, appels } = fauxClient({
      data: [{ id: 'a', heure_debut: '08:15:00', heure_fin: '09:45:00' }],
      error: null,
    })

    const resultat = await lireSessions(client, { du: '2026-01-01', au: '2026-12-04', ville: 'Anglet', spot: 'Les Cavaliers' }, COLONNES_STATISTIQUES)

    expect(resultat).toEqual([{ id: 'a', heure_debut: '08:15', heure_fin: '09:45' }])
    expect(appels).toEqual([
      ['from', 'sessions'],
      ['select', COLONNES_STATISTIQUES],
      ['gte', 'date_session', '2026-01-01'],
      ['lte', 'date_session', '2026-12-04'],
      ['eq', 'ville', 'Anglet'],
      ['eq', 'spot', 'Les Cavaliers'],
      ['order', 'date_session'],
      ['order', 'heure_debut'],
      ['order', 'id'],
      ['range', 0, TAILLE_PAGE - 1],
    ])
  })

  it('ne lit que les sessions d’un surfeur quand un pseudo est donné', async () => {
    const { client, appels } = fauxClient({ data: [], error: null })

    await lireSessions(client, { pseudo: 'lea_40' })

    expect(appels).toContainEqual(['eq', 'pseudo', 'lea_40'])
  })

  it('n’applique aucun filtre absent et lit toutes les colonnes par défaut', async () => {
    const { client, appels } = fauxClient({ data: [], error: null })

    await lireSessions(client, { du: null, au: null, ville: null })

    expect(appels.map(([methode]) => methode)).not.toContain('gte')
    expect(appels).toContainEqual(['select', '*'])
  })

  it('lit page après page tant qu’une page est pleine', async () => {
    const { client, appels } = fauxClient(
      { data: lignes(TAILLE_PAGE), error: null },
      { data: lignes(3), error: null },
    )

    const resultat = await lireSessions(client, {})

    expect(resultat).toHaveLength(TAILLE_PAGE + 3)
    expect(appels.filter(([methode]) => methode === 'range')).toEqual([
      ['range', 0, TAILLE_PAGE - 1],
      ['range', TAILLE_PAGE, 2 * TAILLE_PAGE - 1],
    ])
  })

  it('garde l’ordre des lignes d’une page à l’autre et raccourcit chaque heure', async () => {
    const page = Array.from({ length: TAILLE_PAGE }, (_, i) => ({ id: `a${i}`, heure_debut: '08:15:00', heure_fin: '09:45:00' }))
    const { client } = fauxClient(
      { data: page, error: null },
      { data: [{ id: 'fin', heure_debut: '10:00:00', heure_fin: '11:00:00' }], error: null },
    )

    const resultat = await lireSessions(client, {})

    expect(resultat[0]).toEqual({ id: 'a0', heure_debut: '08:15', heure_fin: '09:45' })
    expect(resultat[TAILLE_PAGE - 1].id).toBe(`a${TAILLE_PAGE - 1}`)
    expect(resultat.at(-1)).toEqual({ id: 'fin', heure_debut: '10:00', heure_fin: '11:00' })
  })

  it('lève une erreur quand la base refuse', async () => {
    const { client } = fauxClient({ data: null, error: { message: 'délai dépassé' } })

    await expect(lireSessions(client, {})).rejects.toThrow('délai dépassé')
  })
})

describe('lireSignalements', () => {
  it('ne garde que les sessions avec une pollution, les plus récentes d’abord', async () => {
    const signalement = { id: 'a', pollutions: ['dechets'] }
    const { client, appels } = fauxClient({ data: [signalement], error: null })

    await expect(lireSignalements(client, { du: null, au: null, ville: 'Anglet', spot: 'Les Cavaliers', limite: 20 })).resolves.toEqual([
      signalement,
    ])
    expect(appels).toEqual([
      ['from', 'sessions'],
      ['select', 'id,date_session,ville,spot,latitude,longitude,pollutions,observations'],
      ['eq', 'ville', 'Anglet'],
      ['eq', 'spot', 'Les Cavaliers'],
      ['neq', 'pollutions', '{}'],
      ['order', 'date_session', { ascending: false }],
      ['order', 'heure_debut', { ascending: false }],
      ['order', 'id', { ascending: false }],
      ['limit', 20],
    ])
  })

  it('lève une erreur quand la base refuse', async () => {
    const { client } = fauxClient({ data: null, error: { message: 'colonne inconnue' } })

    await expect(lireSignalements(client, { limite: 50 })).rejects.toThrow('colonne inconnue')
  })
})
