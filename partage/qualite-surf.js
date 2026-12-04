// Qualité du surf heure par heure : une note sur 5 d'après la houle, sa période,
// le vent (de terre ou de mer selon l'orientation du spot) et la marée.
// Règles simples de l'équipe, à lire comme une indication.

export const HEURES_CRENEAU = 12

/** Écart entre deux directions, de 0 à 180 degrés. */
function ecartAngle(a, b) {
  const ecart = Math.abs(a - b) % 360
  return ecart > 180 ? 360 - ecart : ecart
}

/**
 * D'où vient le vent par rapport au spot : « mer », « terre » ou « travers ».
 * @param {number|null} direction direction d'où vient le vent, en degrés
 * @param {number|null} orientation cap du spot vers le large, en degrés
 */
export function ventDe(direction, orientation) {
  if (direction == null || orientation == null) return null
  const ecart = ecartAngle(direction, orientation)
  if (ecart <= 60) return 'mer'
  return ecart >= 120 ? 'terre' : 'travers'
}

function pointsHoule(houle) {
  if (houle < 0.3) return 0
  return houle >= 0.6 && houle <= 2.5 ? 2 : 1
}

function pointsPeriode(periode) {
  if (periode >= 12) return 2
  return periode >= 8 ? 1 : 0
}

function pointsVent(heure, orientation) {
  const origine = ventDe(heure.vent_direction, orientation)
  if (origine === 'terre' || (heure.vent_noeuds !== null && heure.vent_noeuds < 8)) return 1
  return origine === 'mer' && heure.vent_noeuds > 15 ? -1 : 0
}

/** Note d'une heure, de 1 à 5 ; null sans hauteur de houle. La marée montante ajoute un point. */
export function noterHeure(heure, suivante, orientation) {
  if (heure.houle_m == null) return null
  const maree = suivante && suivante.niveau_mer_m > heure.niveau_mer_m ? 1 : 0
  const note = pointsHoule(heure.houle_m) + pointsPeriode(heure.houle_periode_s) + pointsVent(heure, orientation) + maree
  return Math.min(5, Math.max(1, note))
}

/** Notes des prochaines heures, dans l'ordre. */
export function noterHeures(heures, orientation, nombre = HEURES_CRENEAU) {
  return heures.slice(0, nombre).map((heure, rang) => noterHeure(heure, heures[rang + 1], orientation))
}

/** Meilleur créneau des prochaines heures : { debut, fin, note }, ou null sans donnée. */
export function meilleurCreneau(heures, orientation, nombre = HEURES_CRENEAU) {
  const notes = noterHeures(heures, orientation, nombre)
  let debut = -1
  for (let rang = 0; rang < notes.length; rang += 1) {
    if (notes[rang] !== null && (debut === -1 || notes[rang] > notes[debut])) debut = rang
  }
  if (debut === -1) return null
  let dernier = debut
  while (notes[dernier + 1] === notes[debut]) dernier += 1
  // Le créneau se termine à la fin de sa dernière heure.
  const fin = heures[dernier + 1] ?? heures[dernier]
  return { debut: heures[debut].heure, fin: fin.heure, note: notes[debut] }
}
