import { TEXTES, remplir } from '../../textes.js'

// Dessins simples, aux couleurs du thème, pour les produits sans photo. Choisis d'après la famille de la fiche.
const DESSINS = {
  Textile: [
    'M24 10h16l14 8-5 12-7-4v28H22V26l-7 4-5-12z',
    'M22 54h8v8h-8z',
    'M34 54h8v8h-8z',
  ],
}
const FLACON = ['M26 8h12v8H26z', 'M22 16h20a4 4 0 0 1 4 4v36a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4z']

/** Illustration d'un produit sans photo : ce n'est pas une photo du produit, et le texte alternatif le dit. */
export default function Illustration({ famille, nature, taille }) {
  return (
    <svg
      className="illustration"
      viewBox="0 0 64 64"
      width={taille}
      height={taille}
      role="img"
      aria-label={remplir(TEXTES.materiel.vitrine.illustration, { nature })}
    >
      <circle className="illustration-fond" cx="32" cy="34" r="30" />
      {(DESSINS[famille] ?? FLACON).map((trace) => (
        <path key={trace} className="illustration-trait" d={trace} />
      ))}
      <path className="illustration-vague" d="M4 50c8-6 14 6 22 0s14 6 22 0 8 2 12 0" />
    </svg>
  )
}
