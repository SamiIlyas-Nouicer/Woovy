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

const demi = (note) => Math.round(note * 2) / 2

/**
 * Notes des prochaines heures, relatives à la journée : la meilleure heure vaut 5,
 * les autres sont en proportion, arrondies à la demi-étoile (0,5 au minimum).
 */
export function noterHeures(heures, orientation, nombre = HEURES_CRENEAU) {
  const brutes = heures.slice(0, nombre).map((heure, rang) => noterHeure(heure, heures[rang + 1], orientation))
  const maximum = Math.max(0, ...brutes.filter((note) => note !== null))
  return brutes.map((note) => (note === null ? null : Math.max(0.5, demi((note / maximum) * 5))))
}

const DUREES_CRENEAU = [3, 2]

/**
 * Meilleur créneau des prochaines heures : les 2 à 3 heures qui se suivent avec la
 * meilleure note moyenne (à égalité, le plus long puis le plus tôt). null sans donnée.
 * @returns {{ debut: string, fin: string, note: number } | null}
 */
export function meilleurCreneau(heures, orientation, nombre = HEURES_CRENEAU) {
  const notes = noterHeures(heures, orientation, nombre)
  let meilleur = null
  for (const duree of DUREES_CRENEAU) {
    for (let debut = 0; debut + duree <= notes.length; debut += 1) {
      const fenetre = notes.slice(debut, debut + duree)
      if (fenetre.includes(null)) continue
      const moyenne = fenetre.reduce((somme, note) => somme + note, 0) / duree
      if (meilleur === null || moyenne > meilleur.moyenne) meilleur = { debut, duree, moyenne }
    }
  }
  if (meilleur === null) return null
  // Le créneau se termine à la fin de sa dernière heure.
  const dernier = meilleur.debut + meilleur.duree - 1
  const fin = heures[dernier + 1] ?? heures[dernier]
  return { debut: heures[meilleur.debut].heure, fin: fin.heure, note: demi(meilleur.moyenne) }
}
