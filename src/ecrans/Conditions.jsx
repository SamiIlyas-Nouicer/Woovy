import EtatChargement from '../composants/EtatChargement.jsx'
import Icone from '../composants/Icone.jsx'
import { hashDe } from '../navigation.js'
import { useSpotChoisi } from '../spot-choisi.js'
import { TEXTES } from '../textes.js'
import { useChargement } from '../useChargement.js'
import { carteMaree, cartesConditions, formaterHeure } from './conditions/calculs.js'
import { chargerConditions } from './conditions/charger.js'

const T = TEXTES.conditions
const SOURCE_URL = 'https://open-meteo.com/'

function Carte({ titre, icone, valeur, details }) {
  return (
    <div>
      <dt>
        {titre}
        {icone && <Icone nom={icone} taille={18} />}
      </dt>
      <dd>{valeur}</dd>
      {details.map((detail) => (
        <dd key={detail} className="conditions-detail">
          {detail}
        </dd>
      ))}
    </div>
  )
}

/** Mesures d'un côté ; marée et emplacement de la webcam de l'autre (côte à côte sur grand écran). */
function Cartes({ conditions }) {
  return (
    <div className="conditions-grille">
      <div className="conditions-mesures">
        <p className="intro">{`${T.prevision} ${formaterHeure(conditions.actuel.heure)}`}</p>
        <dl className="chiffres conditions-cartes">
          {cartesConditions(conditions).map((carte) => (
            <Carte key={carte.titre} {...carte} />
          ))}
        </dl>
      </div>
      <div className="conditions-cote">
        <dl className="chiffres conditions-maree">
          <Carte {...carteMaree(conditions.heures)} />
        </dl>
        <section className="conditions-webcam" aria-labelledby="titre-webcam">
          <h2 id="titre-webcam">{TEXTES.webcam.titre}</h2>
          <p>{TEXTES.webcam.texte}</p>
        </section>
      </div>
    </div>
  )
}

export default function Conditions() {
  const [spot] = useSpotChoisi()
  const { phase, donnees, message, recharger } = useChargement(chargerConditions, spot)

  return (
    <section aria-labelledby="titre-ecran">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <p className="conditions-lieu">{`${spot.spot} — ${spot.ville}`}</p>

      <EtatChargement phase={phase} message={message} recharger={recharger} />
      {phase === 'pret' && (donnees.actuel ? <Cartes conditions={donnees} /> : <p>{T.non_disponible}</p>)}

      <p className="conditions-action">
        <a className="bouton" href={hashDe('session')}>
          {T.j_y_vais}
        </a>
        <span className="intro">{T.j_y_vais_aide}</span>
      </p>
      <p className="conditions-source">
        <a href={SOURCE_URL}>{T.source}</a>
      </p>
    </section>
  )
}
