// Lectures de la table « sessions » pour l'Espace Surfrider (docs/base-de-donnees.md).

const TABLE = 'sessions'
// Supabase plafonne une réponse à 1000 lignes : on lit par pages de cette taille.
export const TAILLE_PAGE = 1000

export const COLONNES_STATISTIQUES = [
  'pseudo',
  'ville',
  'spot',
  'latitude',
  'longitude',
  'date_session',
  'duree_minutes',
  'produits',
  'pollutions',
  'symptomes',
  'baigneurs',
  'pratiquants_nautiques',
  'bateaux_peche',
  'bateaux_loisir',
  'bateaux_voile',
].join(',')

const COLONNES_SIGNALEMENTS = 'id,date_session,ville,spot,latitude,longitude,pollutions,observations'

/** Applique les filtres facultatifs du, au, ville, spot et pseudo à une requête. */
function filtrer(requete, { du, au, ville, spot, pseudo }) {
  let filtree = requete
  if (du) filtree = filtree.gte('date_session', du)
  if (au) filtree = filtree.lte('date_session', au)
  if (ville) filtree = filtree.eq('ville', ville)
  if (spot) filtree = filtree.eq('spot', spot)
  if (pseudo) filtree = filtree.eq('pseudo', pseudo)
  return filtree
}

/** Postgres renvoie les colonnes « time » en HH:MM:SS ; le contrat veut HH:MM. */
function heuresCourtes(ligne) {
  if (!ligne.heure_debut) return ligne
  return { ...ligne, heure_debut: ligne.heure_debut.slice(0, 5), heure_fin: ligne.heure_fin.slice(0, 5) }
}

/**
 * Toutes les sessions qui passent le filtre, de la plus ancienne à la plus récente.
 * @param {string} colonnes colonnes à lire, séparées par des virgules
 */
export async function lireSessions(client, filtre, colonnes = '*') {
  const lignes = []
  for (let debut = 0; ; debut += TAILLE_PAGE) {
    const { data, error } = await filtrer(client.from(TABLE).select(colonnes), filtre)
      .order('date_session')
      .order('heure_debut')
      .order('id')
      .range(debut, debut + TAILLE_PAGE - 1)
    if (error) throw new Error(`Lecture des sessions impossible : ${error.message}`)
    // Ligne par ligne : pas de tableau intermédiaire ni de page entière passée en arguments.
    for (const ligne of data) lignes.push(heuresCourtes(ligne))
    if (data.length < TAILLE_PAGE) return lignes
  }
}

/** Sessions avec au moins une pollution, de la plus récente à la plus ancienne. */
export async function lireSignalements(client, { limite, ...filtre }) {
  const decroissant = { ascending: false }
  const { data, error } = await filtrer(client.from(TABLE).select(COLONNES_SIGNALEMENTS), filtre)
    .neq('pollutions', '{}')
    .order('date_session', decroissant)
    .order('heure_debut', decroissant)
    .order('id', decroissant)
    .limit(limite)
  if (error) throw new Error(`Lecture des signalements impossible : ${error.message}`)
  return data
}
