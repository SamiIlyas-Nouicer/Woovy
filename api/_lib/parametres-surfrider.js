// Filtres des routes de l'Espace Surfrider : statistiques, signalements, export
// (docs/api.md).
import { MESSAGES, dateDuJourParis, estUneVraieDate } from '../../partage/session.js'

export const LIMITE = { min: 1, max: 200, parDefaut: 50 }
export const MESSAGE_LIMITE = `Nombre entier entre ${LIMITE.min} et ${LIMITE.max} attendu.`
export const MESSAGE_PERIODE = 'La date de début doit précéder la date de fin.'
const LONGUEUR_VILLE = 80

/** Premier jour du mois situé onze mois avant la date : douze mois pleins jusqu'à elle. */
export function debutDesDouzeMois(date) {
  const [annee, mois] = date.split('-').map(Number)
  const index = annee * 12 + (mois - 1) - 11
  const moisDebut = String((index % 12) + 1).padStart(2, '0')
  return `${Math.floor(index / 12)}-${moisDebut}-01`
}

function lireDate(brut) {
  const texte = (brut ?? '').trim()
  if (texte === '') return { valeur: null }
  return estUneVraieDate(texte) ? { valeur: texte } : { erreur: MESSAGES.date }
}

/** Ville ou spot : texte facultatif, comparé tel quel. */
function lireVille(brut) {
  const texte = (brut ?? '').trim()
  if (texte === '') return { valeur: null }
  return texte.length <= LONGUEUR_VILLE ? { valeur: texte } : { erreur: MESSAGES.texte_long }
}

function lireLimite(brut) {
  const texte = (brut ?? '').trim()
  if (texte === '') return { valeur: LIMITE.parDefaut }
  const nombre = /^\d+$/.test(texte) ? Number(texte) : Number.NaN
  const valide = nombre >= LIMITE.min && nombre <= LIMITE.max
  return valide ? { valeur: nombre } : { erreur: MESSAGE_LIMITE }
}

/** Rassemble des résultats { valeur } / { erreur } en un filtre ou une liste d'erreurs. */
function assembler(resultats) {
  const filtre = {}
  const erreurs = {}
  for (const [champ, { valeur, erreur }] of Object.entries(resultats)) {
    if (erreur) erreurs[champ] = erreur
    else filtre[champ] = valeur
  }
  if (filtre.du && filtre.au && filtre.du > filtre.au) erreurs.du = MESSAGE_PERIODE
  const valide = Object.keys(erreurs).length === 0
  return { valide, filtre: valide ? filtre : null, erreurs }
}

const lireBase = (parametres) => ({
  du: lireDate(parametres.get('du')),
  au: lireDate(parametres.get('au')),
  ville: lireVille(parametres.get('ville')),
  spot: lireVille(parametres.get('spot')),
})

/**
 * Filtre des statistiques : sans dates, les douze derniers mois ; une date seule
 * complète l'autre.
 * @param {URLSearchParams} parametres
 */
export function lireFiltreStatistiques(parametres, maintenant = new Date()) {
  const lu = assembler(lireBase(parametres))
  if (!lu.valide) return lu

  const au = lu.filtre.au ?? dateDuJourParis(maintenant)
  const du = lu.filtre.du ?? debutDesDouzeMois(au)
  const { ville, spot } = lu.filtre
  return assembler({ du: { valeur: du }, au: { valeur: au }, ville: { valeur: ville }, spot: { valeur: spot } })
}

const LONGUEUR_PSEUDO = 30

/** Pseudo facultatif, comparé en minuscules comme à l'enregistrement. */
function lirePseudo(brut) {
  const texte = (brut ?? '').trim().toLowerCase()
  if (texte === '') return { valeur: null }
  return texte.length <= LONGUEUR_PSEUDO ? { valeur: texte } : { erreur: MESSAGES.pseudo }
}

/** Filtre de l'export : sans dates, aucune borne. Avec un pseudo, seulement les sessions de ce surfeur. */
export function lireFiltreExport(parametres) {
  return assembler({ ...lireBase(parametres), pseudo: lirePseudo(parametres.get('pseudo')) })
}

/** Filtre des signalements : comme l'export, avec une limite. */
export function lireFiltreSignalements(parametres) {
  return assembler({ ...lireBase(parametres), limite: lireLimite(parametres.get('limite')) })
}
