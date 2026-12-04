// Calculs de « Mon carnet » : bilan d'un surfeur à partir de ses sessions.
// Fonctions pures, sans React.
import { decalerJours, lundiDe } from '../../../partage/semaine.js'

const MOIS_AFFICHES = 12
const comparerMois = (a, b) => (a.mois < b.mois ? -1 : 1)

/** Période du bilan : du premier jour du mois d'il y a onze mois jusqu'à aujourd'hui. */
export function periodeDuBilan(aujourdhui) {
  const [annee, mois] = aujourdhui.split('-').map(Number)
  const index = annee * 12 + (mois - 1) - (MOIS_AFFICHES - 1)
  const du = `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}-01`
  return { du, au: aujourdhui }
}

function incrementer(groupe, duree) {
  groupe.sessions += 1
  groupe.minutes += duree
}

/**
 * Bilan des douze derniers mois, dans la même forme que GET /api/statistiques
 * pour réutiliser le graphique de l'Espace Surfrider.
 * @param {object[]} sessions sessions du surfeur (GET /api/sessions)
 * @param {string} aujourdhui date du jour, AAAA-MM-JJ
 */
export function bilanCarnet(sessions, aujourdhui) {
  const periode = periodeDuBilan(aujourdhui)
  const parMois = new Map()
  const parSpot = new Map()
  const parSpotMois = new Map()
  let total = 0
  let minutes = 0

  for (const session of sessions) {
    const { date_session: date, duree_minutes: duree, ville, spot } = session
    if (date < periode.du || date > periode.au) continue
    const mois = date.slice(0, 7)
    const cle = `${ville}\0${spot}`
    const cleSpotMois = `${cle}\0${mois}`
    total += 1
    minutes += duree

    const groupeMois = parMois.get(mois)
    if (groupeMois) incrementer(groupeMois, duree)
    else parMois.set(mois, { mois, sessions: 1, minutes: duree })

    const groupeSpot = parSpot.get(cle)
    if (groupeSpot) incrementer(groupeSpot, duree)
    else parSpot.set(cle, { ville, spot, sessions: 1, minutes: duree })

    const groupeSpotMois = parSpotMois.get(cleSpotMois)
    if (groupeSpotMois) incrementer(groupeSpotMois, duree)
    else parSpotMois.set(cleSpotMois, { ville, spot, mois, sessions: 1, minutes: duree })
  }

  return {
    periode,
    total_sessions: total,
    duree_totale_minutes: minutes,
    par_mois: [...parMois.values()].sort(comparerMois),
    par_spot: [...parSpot.values()].sort((a, b) => b.sessions - a.sessions),
    par_spot_mois: [...parSpotMois.values()],
  }
}

/**
 * Repères du surfeur sur toutes ses sessions : semaines d'affilée avec au moins une
 * session, plus longue session, total du mois en cours et détail par semaine
 * (même forme que GET /api/statistiques, pour le graphique des huit semaines).
 */
export function reperesCarnet(sessions, aujourdhui) {
  const parSemaine = new Map()
  const moisCourant = aujourdhui.slice(0, 7)
  const mois = { sessions: 0, minutes: 0 }
  let record = null

  for (const session of sessions) {
    const { date_session: date, duree_minutes: duree } = session
    const semaine = lundiDe(date)
    const groupe = parSemaine.get(semaine)
    if (groupe) incrementer(groupe, duree)
    else parSemaine.set(semaine, { semaine, sessions: 1, minutes: duree })
    if (date.startsWith(moisCourant)) incrementer(mois, duree)
    if (record === null || duree > record.duree_minutes) record = session
  }

  // La série reste en cours tant que la semaine d'avant a eu sa session.
  let semaine = lundiDe(aujourdhui)
  if (!parSemaine.has(semaine)) semaine = decalerJours(semaine, -7)
  let serie = 0
  while (parSemaine.has(semaine)) {
    serie += 1
    semaine = decalerJours(semaine, -7)
  }

  return { serie_semaines: serie, record, mois, par_semaine: [...parSemaine.values()], periode: { au: aujourdhui } }
}

/** Adresse du CSV des sessions d'un surfeur (GET /api/export?pseudo=). */
export const adresseExportSurfeur = (pseudo) => `/api/export?${new URLSearchParams({ pseudo })}`

/** « 08:15:00 » et « 09:45 » → « 08:15 – 09:45 ». */
export function libelleHoraires({ heure_debut: debut, heure_fin: fin }) {
  return `${debut.slice(0, 5)} – ${fin.slice(0, 5)}`
}

/** Codes d'une liste traduits et joints : « Déchets, Mousse ». */
export function libelleCodes(codes, libelles) {
  return codes.map((code) => libelles[code] ?? code).join(', ')
}
