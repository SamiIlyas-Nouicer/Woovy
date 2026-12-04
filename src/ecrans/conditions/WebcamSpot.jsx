import { useState } from 'react'
import { appelerApi } from '../../client-api.js'
import { TEXTES, remplir } from '../../textes.js'

const W = TEXTES.webcam

/**
 * Carte « Webcam en direct ». Sans clé Windy côté serveur (`disponible` faux),
 * l'emplacement reste réservé. Sinon l'image n'est demandée qu'au clic, et
 * elle n'est jamais affichée plus grande que sa taille d'origine.
 */
export default function WebcamSpot({ spot, disponible }) {
  const [etat, setEtat] = useState({ phase: 'repos' })

  async function voir() {
    setEtat({ phase: 'chargement' })
    try {
      const { webcam } = await appelerApi('/api/webcam', {
        parametres: { latitude: spot.latitude, longitude: spot.longitude },
      })
      setEtat(webcam ? { phase: 'pret', webcam } : { phase: 'absente' })
    } catch {
      setEtat({ phase: 'absente' })
    }
  }

  const { phase, webcam } = etat
  return (
    <section className="conditions-webcam" aria-labelledby="titre-webcam">
      <h2 id="titre-webcam">{W.titre}</h2>
      {!disponible && <p>{W.texte}</p>}
      {disponible && phase !== 'pret' && (
        <button type="button" className="bouton-secondaire" disabled={phase === 'chargement'} onClick={voir}>
          {phase === 'chargement' ? TEXTES.appli.chargement : W.voir}
        </button>
      )}
      {phase === 'absente' && <p role="status">{W.indisponible}</p>}
      {phase === 'pret' && (
        <>
          <img
            src={webcam.image}
            alt={remplir(W.alt, { titre: webcam.titre })}
            width={webcam.largeur}
            height={webcam.hauteur}
            decoding="async"
            referrerPolicy="no-referrer"
          />
          <p>
            <a href={webcam.lien} rel="noopener noreferrer">
              {W.lien}
            </a>
          </p>
        </>
      )}
    </section>
  )
}
