import { TEXTES, remplir } from '../../textes.js'

// Dessins simples, aux couleurs du thème, pour les produits sans photo. Choisis d'après la famille de la fiche.
const COMBINAISON = {
  // Combinaison intégrale : manches et jambes longues, zip dans le dos.
  formes: ['M27 8h10l5 3 9 24-4.5 2L40 22v12l1 26h-6.5L33 38h-2l-1.5 22H23l1-26V22l-6.5 15-4.5-2 9-24z'],
  accents: ['M32 9v17', 'M30 26h4'],
}
const TUBE = {
  // Tube de crème : fond pincé en haut, bouchon en bas.
  formes: ['M21 7h22l-3 41H24z', 'M27 50h10v8H27z'],
  accents: ['M32 22a5 5 0 1 0 0.01 0z'],
}
const DESSINS = { Textile: COMBINAISON }

/** Illustration d'un produit sans photo : ce n'est pas une photo du produit, et le texte alternatif le dit. */
export default function Illustration({ famille, nature, taille }) {
  const dessin = DESSINS[famille] ?? TUBE
  return (
    <svg
      className="illustration"
      viewBox="0 0 64 64"
      width={taille}
      height={taille}
      role="img"
      aria-label={remplir(TEXTES.materiel.vitrine.illustration, { nature })}
    >
      <rect className="illustration-fond" width="64" height="64" rx="10" />
      {dessin.formes.map((trace) => (
        <path key={trace} className="illustration-trait" d={trace} />
      ))}
      {dessin.accents.map((trace) => (
        <path key={trace} className="illustration-accent" d={trace} />
      ))}
    </svg>
  )
}
