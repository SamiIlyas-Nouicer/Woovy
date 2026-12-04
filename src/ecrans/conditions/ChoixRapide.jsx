import { useState } from 'react'
import Icone from '../../composants/Icone.jsx'
import { SPOTS } from '../../donnees/spots.js'
import { cleSpot, spotLePlusProche, useFavoris } from '../../favoris.js'
import { TEXTES } from '../../textes.js'

const T = TEXTES.conditions

/** Étoile du spot favori et bouton « Spot le plus proche » (position du téléphone, jamais envoyée). */
export default function ChoixRapide({ spot, onSpot }) {
  const [favoris, basculer] = useFavoris()
  const [refus, setRefus] = useState(false)
  const favori = favoris.includes(cleSpot(spot))

  function chercherLePlusProche() {
    const geolocalisation = globalThis.navigator.geolocation
    if (!geolocalisation) return setRefus(true)
    return geolocalisation.getCurrentPosition(
      ({ coords }) => {
        setRefus(false)
        onSpot(spotLePlusProche(SPOTS, coords))
      },
      () => setRefus(true),
    )
  }

  return (
    <div className="choix-rapide">
      <button type="button" className="bouton-secondaire" aria-pressed={favori} onClick={() => basculer(spot)}>
        <Icone nom="etoile" taille={18} />
        <span className="visuellement-cache">{favori ? T.favori_retirer : T.favori_ajouter}</span>
      </button>
      <button type="button" className="bouton-secondaire" onClick={chercherLePlusProche}>
        <Icone nom="lieu" taille={18} />
        {T.plus_proche}
      </button>
      {refus && <p role="status">{T.position_refusee}</p>}
    </div>
  )
}
