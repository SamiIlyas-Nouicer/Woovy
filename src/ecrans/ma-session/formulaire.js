import { ACTIVITES, COMPTEURS, dateDuJourParis } from '../../../partage/session.js'
import { SPOTS, trouverSpot } from '../../donnees/spots.js'

const CLE_MEMOIRE = 'woovy.surfeur'
const DUREE_PAR_DEFAUT_MIN = 60

// Pastilles « Combien de temps ? », en minutes (« 2 h+ » vaut deux heures, à affiner dans les détails).
export const DUREES_RAPIDES = Object.freeze(['45', '60', '90', '120'])

const FORMAT_HEURE_PARIS = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Europe/Paris',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

const COMPTEURS_INITIAUX = Object.freeze(
  Object.fromEntries(Object.keys(COMPTEURS).map((champ) => [champ, 0])),
)

function heureParis(instant) {
  return FORMAT_HEURE_PARIS.format(instant)
}

const MEMOIRE_VIDE = Object.freeze({ pseudo: '', ville: '', spot: '', activite: 'surf' })

/** Pseudo, lieu et activité de la dernière session, pour ne pas les ressaisir. */
export function lireMemoire(stockage) {
  try {
    const lu = { ...MEMOIRE_VIDE, ...JSON.parse(stockage.getItem(CLE_MEMOIRE)) }
    const activite = ACTIVITES.includes(lu.activite) ? lu.activite : MEMOIRE_VIDE.activite
    return { pseudo: lu.pseudo, ville: lu.ville, spot: lu.spot, activite }
  } catch {
    return { ...MEMOIRE_VIDE }
  }
}

export function ecrireMemoire(stockage, { pseudo, ville, spot, activite }) {
  try {
    stockage.setItem(CLE_MEMOIRE, JSON.stringify({ pseudo, ville, spot, activite }))
  } catch {
    // Stockage refusé (navigation privée) : on continue sans mémoire.
  }
}

/** Session qui vient de finir : fin maintenant, début `minutes` plus tôt, à la date du début. */
export function plageDepuisDuree(maintenant, minutes) {
  const debut = new Date(maintenant.getTime() - minutes * 60_000)
  return { date_session: dateDuJourParis(debut), heure_debut: heureParis(debut), heure_fin: heureParis(maintenant) }
}

/**
 * Formulaire prérempli pour enregistrer une session qui vient de se terminer :
 * aujourd'hui, fin maintenant, début une heure plus tôt.
 */
export function valeursInitiales(maintenant, memoire) {
  // Sans lieu retenu, on part du spot montré par la puce de l'en-tête.
  const lieu = memoire.spot ? {} : { ville: SPOTS[0].ville, spot: SPOTS[0].spot }
  return {
    activite: MEMOIRE_VIDE.activite,
    ...memoire,
    ...lieu,
    ...plageDepuisDuree(maintenant, DUREE_PAR_DEFAUT_MIN),
    ...COMPTEURS_INITIAUX,
    produits: [],
    produit_autre: '',
    pollutions: [],
    symptomes: [],
    observations: '',
  }
}

/** Ajoute les coordonnées quand la ville et le spot saisis sont connus. */
export function avecCoordonnees(valeurs) {
  const connu = trouverSpot(valeurs.ville, valeurs.spot)
  return {
    ...valeurs,
    latitude: connu ? connu.latitude : null,
    longitude: connu ? connu.longitude : null,
  }
}

/** Ramène la saisie d'un compteur à un entier entre 0 et son maximum. */
export function bornerCompteur(saisie, max) {
  const nombre = Math.trunc(Number(saisie))
  if (!Number.isFinite(nombre) || nombre < 0) return 0
  return Math.min(nombre, max)
}

/** Coche ou décoche un code dans une liste, sans la modifier. */
export function basculer(liste, code) {
  return liste.includes(code) ? liste.filter((present) => present !== code) : [...liste, code]
}
