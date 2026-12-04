import EtatChargement from '../composants/EtatChargement.jsx'
import Icone from '../composants/Icone.jsx'
import { hashDe } from '../navigation.js'
import AvantSession, { ApresMesures } from './conditions/AvantSession.jsx'
import ChoixRapide from './conditions/ChoixRapide.jsx'
import WebcamSpot from './conditions/WebcamSpot.jsx'
import { useSpotChoisi } from '../spot-choisi.js'
import { TEXTES } from '../textes.js'
import { useChargement } from '../useChargement.js'
import { cartesConditions, formaterHeure } from './conditions/calculs.js'
import CourbeMaree from './conditions/CourbeMaree.jsx'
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

/** Mesures d'un côté ; courbe des marées et emplacement de la webcam de l'autre (côte à côte sur grand écran). */
function Cartes({ conditions, spot }) {
  return (
    <>
      <AvantSession conditions={conditions} spot={spot} />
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
        <CourbeMaree heures={conditions.heures} />
        {/* La clé remet la carte à zéro quand le spot change. */}
        <WebcamSpot key={`${spot.ville}-${spot.spot}`} spot={spot} disponible={conditions.webcam === true} />
      </div>
      </div>
      <ApresMesures conditions={conditions} />
    </>
  )
}

export default function Conditions() {
  const [spot, choisir] = useSpotChoisi()
  const { phase, donnees, message, recharger } = useChargement(chargerConditions, spot)

  return (
    <section aria-labelledby="titre-ecran">
      <div className="titre-avec-badge">
        <h1 id="titre-ecran">{T.titre}</h1>
        <a className="badge badge-lien" href={hashDe('eau')}>
          <Icone nom="surfrider" taille={16} />
          {TEXTES.eau.titre}
        </a>
      </div>
      <p className="intro">{T.intro}</p>

      <p className="conditions-lieu">{`${spot.spot} — ${spot.ville}`}</p>
      <ChoixRapide spot={spot} onSpot={choisir} />

      <EtatChargement phase={phase} message={message} recharger={recharger} />
      {phase === 'pret' && (donnees.actuel ? <Cartes conditions={donnees} spot={spot} /> : <p>{T.non_disponible}</p>)}

      <p className="conditions-action">
        <a className="bouton" href={hashDe('session')}>
          {T.j_y_vais}
        </a>
        <span className="intro">{T.j_y_vais_aide}</span>
      </p>
      <p className="conditions-materiel">
        <a href={hashDe('materiel')}>
          <Icone nom="materiel" taille={18} />
          {T.materiel}
        </a>
      </p>
      <p className="conditions-source">
        <a href={SOURCE_URL}>{T.source}</a>
      </p>
    </section>
  )
}
