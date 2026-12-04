import { appelerApi } from '../client-api.js'
import EtatChargement from '../composants/EtatChargement.jsx'
import Icone from '../composants/Icone.jsx'
import { HASH_SIGNALER } from '../navigation.js'
import { useSpotChoisi } from '../spot-choisi.js'
import { TEXTES, remplir } from '../textes.js'
import { useChargement } from '../useChargement.js'
import Signalements from './surfrider/Signalements.jsx'

const T = TEXTES.eau
const LIMITE = 10

/** Derniers relevés de pollution du spot (GET /api/signalements). Fonction stable, pour useChargement. */
async function chargerReleves({ ville, spot }) {
  const { signalements } = await appelerApi('/api/signalements', { parametres: { ville, spot, limite: LIMITE } })
  return signalements
}

/** « Qualité de l'eau » : ce que les surfeurs ont signalé sur le spot choisi, et un bouton pour signaler. */
export default function QualiteEau() {
  const [spot] = useSpotChoisi()
  const { phase, donnees: releves, message, recharger } = useChargement(chargerReleves, spot)

  return (
    <section aria-labelledby="titre-ecran" className="eau">
      <div className="titre-avec-badge">
        <h1 id="titre-ecran">{T.titre}</h1>
        <span className="badge">{T.badge}</span>
      </div>
      <p className="intro">{T.intro}</p>

      <EtatChargement phase={phase} message={message} recharger={recharger} />
      {phase === 'pret' && (
        <p className="eau-resume">
          <Icone nom="surfrider" taille={28} />
          <span>
            <strong>{remplir(T.resume, { nombre: releves.length })}</strong>
            {`${spot.spot} — ${spot.ville}`}
          </span>
        </p>
      )}

      <a className="bouton" href={HASH_SIGNALER}>
        {T.signaler}
      </a>

      {phase === 'pret' && (
        <section aria-labelledby="titre-releves">
          <h2 id="titre-releves">{T.derniers}</h2>
          <p className="intro">{T.derniers_aide}</p>
          <Signalements signalements={releves} />
        </section>
      )}
    </section>
  )
}
