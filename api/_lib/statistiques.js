// Calcul des statistiques de GET /api/statistiques (docs/api.md), à partir des
// sessions lues en base. Fonction pure : aucun accès réseau.
import { COMPTEURS } from '../../partage/session.js'

const CLES_COMPTEURS = Object.keys(COMPTEURS)
const COMPARATEUR_FR = new Intl.Collator('fr')
const comparerTexte = (a, b) => COMPARATEUR_FR.compare(a, b)
const comparerMois = (a, b) => (a.mois < b.mois ? -1 : 1)

function ajouterTemps(entree, minutes) {
  entree.sessions += 1
  entree.minutes += minutes
  return entree
}

function cumulerMois(groupes, mois, minutes) {
  const existant = groupes.get(mois)
  if (existant) return ajouterTemps(existant, minutes)
  const entree = { mois, sessions: 1, minutes }
  groupes.set(mois, entree)
  return entree
}

/** « 2026-12-03 » (un jeudi) → « 2026-11-30 », le lundi de sa semaine. */
export function lundiDe(date) {
  const jour = new Date(`${date}T00:00:00Z`)
  jour.setUTCDate(jour.getUTCDate() - ((jour.getUTCDay() + 6) % 7))
  return jour.toISOString().slice(0, 10)
}

function cumulerSemaine(groupes, semaine, minutes) {
  const existant = groupes.get(semaine)
  if (existant) return ajouterTemps(existant, minutes)
  const entree = { semaine, sessions: 1, minutes }
  groupes.set(semaine, entree)
  return entree
}

function cumulerSpot(groupes, cle, ville, spot, minutes) {
  const existant = groupes.get(cle)
  if (existant) return ajouterTemps(existant, minutes)
  const entree = { ville, spot, latitude: null, longitude: null, sessions: 1, minutes }
  groupes.set(cle, entree)
  return entree
}

function cumulerSpotMois(groupes, cle, ville, spot, mois, minutes) {
  const existant = groupes.get(cle)
  if (existant) return ajouterTemps(existant, minutes)
  const entree = { ville, spot, mois, sessions: 1, minutes }
  groupes.set(cle, entree)
  return entree
}

function compterCodes(compteur, codes) {
  for (const code of codes) compteur.set(code, (compteur.get(code) ?? 0) + 1)
}

const parSessionsPuisNom = (nom) => (a, b) =>
  b.sessions - a.sessions || b.minutes - a.minutes || comparerTexte(nom(a), nom(b))

function codesTries(compteur) {
  return [...compteur]
    .map(([code, sessions]) => ({ code, sessions }))
    .sort((a, b) => b.sessions - a.sessions || comparerTexte(a.code, b.code))
}

const arrondir = (valeur, decimales) => {
  const facteur = 10 ** decimales
  return Math.round(valeur * facteur) / facteur
}

/**
 * @param {Array<object>} sessions lignes de la table « sessions »
 * @param {{ du: string, au: string }} periode
 */
export function calculerStatistiques(sessions, periode) {
  const surfeurs = new Set()
  const parMois = new Map()
  const parSemaine = new Map()
  const parSpot = new Map()
  const parSpotMois = new Map()
  const produits = new Map()
  const pollutions = new Map()
  const frequentation = Object.fromEntries(CLES_COMPTEURS.map((cle) => [cle, 0]))
  let dureeTotale = 0
  let signalements = 0
  let avecSymptomes = 0

  for (const session of sessions) {
    const { ville, spot, duree_minutes: minutes } = session
    const mois = session.date_session.slice(0, 7)
    const cleSpot = `${ville}\0${spot}`

    surfeurs.add(session.pseudo)
    dureeTotale += minutes
    cumulerMois(parMois, mois, minutes)
    cumulerSemaine(parSemaine, lundiDe(session.date_session), minutes)
    if (session.pollutions.length > 0) signalements += 1
    if (session.symptomes?.length > 0) avecSymptomes += 1
    cumulerSpotMois(parSpotMois, `${cleSpot}\0${mois}`, ville, spot, mois, minutes)
    const entreeSpot = cumulerSpot(parSpot, cleSpot, ville, spot, minutes)
    if (entreeSpot.latitude === null && session.latitude != null && session.longitude != null) {
      entreeSpot.latitude = session.latitude
      entreeSpot.longitude = session.longitude
    }
    compterCodes(produits, session.produits)
    compterCodes(pollutions, session.pollutions)
    for (const cle of CLES_COMPTEURS) frequentation[cle] += session[cle]
  }

  const total = sessions.length
  const moyenne = (somme, decimales) => (total === 0 ? 0 : arrondir(somme / total, decimales))
  const libelleSpot = ({ ville, spot }) => `${ville} ${spot}`

  return {
    periode: { du: periode.du, au: periode.au },
    total_sessions: total,
    surfeurs: surfeurs.size,
    duree_totale_minutes: dureeTotale,
    duree_moyenne_minutes: moyenne(dureeTotale, 0),
    signalements,
    sessions_avec_symptomes: avecSymptomes,
    par_mois: [...parMois.values()].sort(comparerMois),
    par_semaine: [...parSemaine.values()].sort((a, b) => comparerTexte(a.semaine, b.semaine)),
    par_spot: [...parSpot.values()].sort(parSessionsPuisNom(libelleSpot)),
    par_spot_mois: [...parSpotMois.values()].sort(
      (a, b) => comparerTexte(a.ville, b.ville) || comparerTexte(a.spot, b.spot) || comparerTexte(a.mois, b.mois),
    ),
    produits: codesTries(produits),
    pollutions: codesTries(pollutions),
    frequentation_moyenne: Object.fromEntries(
      Object.entries(frequentation).map(([cle, somme]) => [cle, moyenne(somme, 1)]),
    ),
  }
}
