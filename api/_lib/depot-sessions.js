// Lecture et écriture de la table « sessions » (docs/base-de-donnees.md).

const TABLE = 'sessions'
const DECROISSANT = { ascending: false }

/** Postgres renvoie les colonnes « time » en HH:MM:SS ; le contrat veut HH:MM. */
export function versSession(ligne) {
  return {
    ...ligne,
    heure_debut: ligne.heure_debut?.slice(0, 5) ?? null,
    heure_fin: ligne.heure_fin?.slice(0, 5) ?? null,
  }
}

/** Enregistre une session validée et renvoie la ligne créée. */
export async function enregistrerSession(client, session) {
  const { data, error } = await client.from(TABLE).insert(session).select().single()
  if (error) throw new Error(`Enregistrement de la session impossible : ${error.message}`)
  return versSession(data)
}

/** Sessions d'un surfeur, de la plus récente à la plus ancienne. */
export async function listerSessions(client, { pseudo, limite }) {
  const { data, error } = await client
    .from(TABLE)
    .select()
    .eq('pseudo', pseudo)
    .order('date_session', DECROISSANT)
    .order('heure_debut', DECROISSANT)
    .order('cree_le', DECROISSANT)
    .limit(limite)
  if (error) throw new Error(`Lecture des sessions impossible : ${error.message}`)
  return data.map(versSession)
}
