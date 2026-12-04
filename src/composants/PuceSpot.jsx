import { SPOTS } from '../donnees/spots.js'
import { cleSpot, favorisEnTete, useFavoris } from '../favoris.js'
import { useSpotChoisi } from '../spot-choisi.js'
import { TEXTES } from '../textes.js'
import Icone from './Icone.jsx'

/** Puce de l'en-tête : le spot choisi, retenu d'un écran à l'autre. */
export default function PuceSpot() {
  const [spot, choisir] = useSpotChoisi()
  const [favoris] = useFavoris()
  return (
    <label className="puce-spot">
      <Icone nom="lieu" taille={18} />
      <span className="visuellement-cache">{TEXTES.entete.spot}</span>
      <select value={SPOTS.indexOf(spot)} onChange={(evenement) => choisir(SPOTS[evenement.target.value])}>
        {/* Les favoris d'abord, marqués d'une étoile. */}
        {favorisEnTete(SPOTS, favoris).map((connu) => (
          <option key={cleSpot(connu)} value={SPOTS.indexOf(connu)}>
            {`${favoris.includes(cleSpot(connu)) ? '★ ' : ''}${connu.spot} — ${connu.ville}`}
          </option>
        ))}
      </select>
    </label>
  )
}
