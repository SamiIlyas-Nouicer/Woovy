import { remplir, TEXTES } from '../../textes.js'
import { libelleJour, pointsHebdomadaires } from './calculs.js'

const T = TEXTES.surfrider
const LARGEUR = 320
const HAUTEUR = 170
const MARGE = { cote: 8, haut: 24, bas: 26 }
const BASE = HAUTEUR - MARGE.bas
const LARGEUR_BARRE = 26

/**
 * Graphique par semaine, en SVG fait main : `forme` « courbe » ou « barres ».
 * Chaque valeur est écrite au-dessus de son point (sans unité, pour tenir sur
 * téléphone), et reprise avec son unité dans le libellé lu par les lecteurs d'écran.
 */
export default function GraphiqueSemaines({ serie, cle, forme, titre, unite = '' }) {
  const points = pointsHebdomadaires(serie, cle, { largeur: LARGEUR, hauteur: HAUTEUR, marge: MARGE })
  const ecrire = (valeur) => `${valeur}${unite}`
  const resume = points.map(({ semaine, valeur }) => `${libelleJour(semaine)} : ${ecrire(valeur)}`).join(' ; ')
  const trace = points.map(({ x, y }, rang) => `${rang === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')

  return (
    <svg
      className="graphique-semaines"
      viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}
      role="img"
      aria-label={remplir(T.graphique_libelle, { titre, valeurs: resume })}
    >
      {forme === 'courbe' && (
        <>
          <path className="semaines-aire" d={`${trace} L${points.at(-1).x} ${BASE} L${points[0].x} ${BASE} Z`} />
          <path className="semaines-trace" d={trace} />
        </>
      )}
      {points.map(({ semaine, valeur, x, y }, rang) => (
        <g key={semaine} className={rang === points.length - 1 ? 'semaines-derniere' : undefined}>
          {forme === 'courbe' ? (
            <circle className="semaines-point" cx={x} cy={y} r="4" />
          ) : (
            <rect className="semaines-barre" x={x - LARGEUR_BARRE / 2} y={y} width={LARGEUR_BARRE} height={BASE - y} rx="5" />
          )}
          <text className="semaines-valeur" x={x} y={y - 8} textAnchor="middle">
            {valeur}
          </text>
          <text className="semaines-axe" x={x} y={HAUTEUR - 8} textAnchor="middle">
            {libelleJour(semaine)}
          </text>
        </g>
      ))}
    </svg>
  )
}
