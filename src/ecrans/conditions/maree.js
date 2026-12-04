// Courbe des marées : calculs purs à partir des niveaux de mer heure par heure
// d'Open-Meteo. Pas de coefficient : l'API ne le donne pas.
const HEURES_AFFICHEES = 24

/** Pleines et basses mers des prochaines 24 heures, dans l'ordre : { type, heure, rang }. */
export function extremesMaree(heures) {
  const extremes = []
  const fin = Math.min(heures.length - 1, HEURES_AFFICHEES)
  for (let rang = 1; rang < fin; rang += 1) {
    const avant = heures[rang - 1].niveau_mer_m
    const ici = heures[rang].niveau_mer_m
    const apres = heures[rang + 1].niveau_mer_m
    if (avant == null || ici == null || apres == null) continue
    if (ici >= avant && ici > apres) extremes.push({ type: 'haute', heure: heures[rang].heure, rang })
    else if (ici <= avant && ici < apres) extremes.push({ type: 'basse', heure: heures[rang].heure, rang })
  }
  return extremes
}

const arrondir = (nombre) => Math.round(nombre * 10) / 10

/**
 * Tracé SVG du niveau de la mer sur 24 heures, ou null sans assez de niveaux.
 * @returns {{ trace: string, aire: string, maintenant: {x, y}, reperes: {type, heure, x, y}[] } | null}
 */
export function courbeMaree(heures, { largeur = 320, hauteur = 110, marge = 14 } = {}) {
  const limite = Math.min(heures.length, HEURES_AFFICHEES + 1)
  const connues = []
  let bas = Infinity
  let haut = -Infinity
  for (let rang = 0; rang < limite; rang += 1) {
    const niveau = heures[rang].niveau_mer_m
    if (niveau == null) continue
    connues.push({ niveau, rang })
    if (niveau < bas) bas = niveau
    if (niveau > haut) haut = niveau
  }
  if (connues.length < 2) return null

  const amplitude = haut - bas || 1
  const echelleX = largeur / HEURES_AFFICHEES
  const baseY = hauteur - marge
  const echelleY = (hauteur - 2 * marge) / amplitude
  const placer = (niveau, rang) => ({
    x: arrondir(rang * echelleX),
    y: arrondir(baseY - (niveau - bas) * echelleY),
  })

  const maintenant = placer(connues[0].niveau, connues[0].rang)
  let trace = `M${maintenant.x} ${maintenant.y}`
  let dernierX = maintenant.x
  for (let i = 1; i < connues.length; i += 1) {
    const point = placer(connues[i].niveau, connues[i].rang)
    trace += ` L${point.x} ${point.y}`
    dernierX = point.x
  }

  return {
    trace,
    aire: `${trace} L${dernierX} ${hauteur} L${maintenant.x} ${hauteur} Z`,
    maintenant,
    reperes: extremesMaree(heures).map(({ type, heure, rang }) => ({
      type,
      heure,
      ...placer(heures[rang].niveau_mer_m, rang),
    })),
  }
}

/** Heure de la prochaine pleine mer et de la prochaine basse mer (null si absente). */
export function prochainesMarees(heures) {
  const extremes = extremesMaree(heures)
  const heureDe = (type) => extremes.find((extreme) => extreme.type === type)?.heure ?? null
  return { haute: heureDe('haute'), basse: heureDe('basse') }
}
