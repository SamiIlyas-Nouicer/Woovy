import { TEXTES, remplir } from '../../textes.js'

const R = TEXTES.recapitulatif
const P = TEXTES.partage

/** Texte de la qualité de l'eau : les constats cochés, ou « Rien à signaler ». */
function resumeEau(pollutions) {
  return pollutions.length === 0 ? R.rien : pollutions.map((code) => TEXTES.pollutions[code]).join(', ')
}

/**
 * Récapitulatif vivant de la session en cours, à côté du formulaire sur grand écran :
 * spot, durée, qualité de l'eau et aperçu de la carte à partager.
 */
export default function Recapitulatif({ valeurs, duree }) {
  const spot = valeurs.spot || R.spot_vide
  // En minutes, pour ne pas répéter le « 01:30 » du formulaire.
  const temps = duree ? remplir(R.minutes, { duree }) : R.duree_vide
  return (
    <aside className="recapitulatif" aria-label={R.titre}>
      <h2>{R.titre}</h2>
      <dl>
        <div>
          <dt>{TEXTES.session.spot}</dt>
          <dd>{valeurs.ville ? `${spot} — ${valeurs.ville}` : spot}</dd>
        </div>
        <div>
          <dt>{TEXTES.session.duree}</dt>
          <dd>{temps}</dd>
        </div>
        <div>
          <dt>{TEXTES.session.qualite_eau}</dt>
          <dd>{resumeEau(valeurs.pollutions)}</dd>
        </div>
      </dl>
      <p className="champ-aide">{R.apercu}</p>
      <div className="apercu-carte" aria-hidden="true">
        <span>{P.annonce}</span>
        <strong>{spot}</strong>
        <span className="apercu-pastille">{remplir(P.duree, { duree: temps })}</span>
        <small>{P.signature}</small>
      </div>
    </aside>
  )
}
