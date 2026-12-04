import { TEXTES } from '../../textes.js'

/** Marque du produit : le logo fourni par les données s'il y en a un, sinon un badge texte. Aucun logo n'est dessiné ici. */
export default function Marque({ marque, logo }) {
  return logo ? (
    <img className="marque-logo" src={logo} alt={marque} height="20" loading="lazy" decoding="async" />
  ) : (
    <span className="badge vitrine-marque">{marque}</span>
  )
}

/** Mention des produits de démonstration, sur la carte et sur la fiche. */
export function MentionDemo() {
  return <span className="mention-demo">{TEXTES.materiel.vitrine.demo}</span>
}
