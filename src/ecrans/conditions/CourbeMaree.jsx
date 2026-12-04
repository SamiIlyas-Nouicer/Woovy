import { TEXTES, remplir } from '../../textes.js'
import { formaterHeure, tendanceMer } from './calculs.js'
import { courbeMaree, prochainesMarees } from './maree.js'

const T = TEXTES.conditions
const LARGEUR = 320
const HAUTEUR = 110
const TENDANCES = { monte: T.mer_monte, descend: T.mer_descend, etale: T.mer_etale }

const vers = (heure) => (heure ? remplir(T.vers, { heure: formaterHeure(heure) }) : T.non_disponible)

/** « Courbe des marées » : niveau de la mer sur 24 heures, prochaine pleine mer et prochaine basse mer. */
export default function CourbeMaree({ heures }) {
  const courbe = courbeMaree(heures, { largeur: LARGEUR, hauteur: HAUTEUR })
  const { haute, basse } = prochainesMarees(heures)

  return (
    <section className="conditions-courbe" aria-labelledby="titre-marees">
      <h2 id="titre-marees">{T.courbe_marees}</h2>
      <p className="conditions-tendance">{TENDANCES[tendanceMer(heures)] ?? T.non_disponible}</p>
      {courbe && (
        <svg viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`} role="img" aria-label={T.courbe_libelle} preserveAspectRatio="none">
          <path className="maree-aire" d={courbe.aire} />
          <path className="maree-trace" d={courbe.trace} />
          {courbe.reperes.map(({ type, heure, x, y }) => (
            <circle key={heure} className={`maree-repere maree-${type}`} cx={x} cy={y} r="4" />
          ))}
          <circle className="maree-maintenant" cx={courbe.maintenant.x + 4} cy={courbe.maintenant.y} r="4" />
        </svg>
      )}
      <dl className="conditions-extremes">
        <div>
          <dt>{T.pleine_mer}</dt>
          <dd>{vers(haute)}</dd>
        </div>
        <div>
          <dt>{T.basse_mer}</dt>
          <dd>{vers(basse)}</dd>
        </div>
      </dl>
      <p className="champ-aide">{T.maree_aide}</p>
    </section>
  )
}
