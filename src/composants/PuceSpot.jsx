import { SPOTS } from '../donnees/spots.js'
import { useSpotChoisi } from '../spot-choisi.js'
import { TEXTES } from '../textes.js'
import Icone from './Icone.jsx'

/** Puce de l'en-tête : le spot choisi, retenu d'un écran à l'autre. */
export default function PuceSpot() {
  const [spot, choisir] = useSpotChoisi()
  return (
    <label className="puce-spot">
      <Icone nom="lieu" taille={18} />
      <span className="visuellement-cache">{TEXTES.entete.spot}</span>
      <select value={SPOTS.indexOf(spot)} onChange={(evenement) => choisir(SPOTS[evenement.target.value])}>
        {SPOTS.map((connu, rang) => (
          <option key={`${connu.ville}-${connu.spot}`} value={rang}>
            {`${connu.spot} — ${connu.ville}`}
          </option>
        ))}
      </select>
    </label>
  )
}
