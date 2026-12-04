// Conseils d'avant session, tirés des conditions : bande horaire, combinaison, UV, pluie.
import { HEURES_CRENEAU, meilleurCreneau, noterHeures } from '../../../partage/qualite-surf.js'
import { formaterHeure, formaterMesure, pointCardinal, tendanceMer } from './calculs.js'

// Fiches de Mon matériel vers lesquelles renvoient les conseils (un test vérifie qu'elles existent).
export const PRODUIT_CREME = 'creme-solaire-demo'
export const PRODUIT_COMBINAISON = 'combinaison-surf-demo'

/** Au-dessus de cet indice UV, on rappelle la crème solaire. */
export const SEUIL_UV = 3
/** Cumul de pluie en 48 heures au-dessus duquel on prévient (seuil indicatif de l'équipe). */
export const SEUIL_PLUIE_MM = 10

// Température de l'eau minimale (°C) → combinaison conseillée, de la plus chaude à la plus froide.
const COMBINAISONS = [
  [22, 'short'],
  [18, 'shorty'],
  [15, 'c32'],
  [12, 'c43'],
]

/** Clé de la combinaison conseillée pour une eau donnée ; null si la température manque. */
export function combinaisonPour(eau) {
  if (eau == null) return null
  const trouvee = COMBINAISONS.find(([minimum]) => eau >= minimum)
  return trouvee ? trouvee[1] : 'c54'
}

/** « 2026-12-04T08:12 » → « 8 h 12 ». */
export const formaterHeureMinute = (heure) => `${Number(heure.slice(11, 13))} h ${heure.slice(14, 16)}`

/** Les douze prochaines heures prêtes à afficher, avec leur note sur 5. */
export function bandeHoraire(heures, orientation) {
  const notes = noterHeures(heures, orientation)
  return heures.slice(0, HEURES_CRENEAU).map((heure, rang) => ({
    cle: heure.heure,
    heure: formaterHeure(heure.heure),
    note: notes[rang],
    houle: formaterMesure(heure.houle_m, 'm'),
    periode: formaterMesure(heure.houle_periode_s, 's', 0),
    vent: formaterMesure(heure.vent_noeuds, 'nds', 0),
    direction: heure.vent_direction,
    cardinal: pointCardinal(heure.vent_direction),
    maree: tendanceMer(heures.slice(rang)),
  }))
}


/** Meilleur créneau prêt à afficher : { debut: « 8 h », fin: « 10 h », note: « 4,5 » }, ou null. */
export function creneauAffiche(heures, orientation) {
  const creneau = meilleurCreneau(heures, orientation)
  return creneau && { debut: formaterHeure(creneau.debut), fin: formaterHeure(creneau.fin), note: noteEnTexte(creneau.note) }
}

/** 3.5 → « 3,5 », pour le libellé lu des étoiles. */
export const noteEnTexte = (note) => String(note).replace('.', ',')
