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
  const connues = heures
    .slice(0, HEURES_AFFICHEES + 1)
    .map(({ niveau_mer_m: niveau }, rang) => ({ niveau, rang }))
    .filter(({ niveau }) => niveau != null)
  if (connues.length < 2) return null

  const niveaux = connues.map(({ niveau }) => niveau)
  const bas = Math.min(...niveaux)
  const amplitude = Math.max(...niveaux) - bas || 1
  const placer = ({ niveau, rang }) => ({
    x: arrondir((rang / HEURES_AFFICHEES) * largeur),
    y: arrondir(hauteur - marge - ((niveau - bas) / amplitude) * (hauteur - 2 * marge)),
  })
  const points = connues.map(placer)
  const trace = points.map(({ x, y }, rang) => `${rang === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')

  return {
    trace,
    aire: `${trace} L${points.at(-1).x} ${hauteur} L${points[0].x} ${hauteur} Z`,
    maintenant: points[0],
    reperes: extremesMaree(heures).map(({ type, heure, rang }) => ({
      type,
      heure,
      ...placer({ niveau: heures[rang].niveau_mer_m, rang }),
    })),
  }
}

/** Heure de la prochaine pleine mer et de la prochaine basse mer (null si absente). */
export function prochainesMarees(heures) {
  const extremes = extremesMaree(heures)
  const heureDe = (type) => extremes.find((extreme) => extreme.type === type)?.heure ?? null
  return { haute: heureDe('haute'), basse: heureDe('basse') }
}
