// Icônes dessinées à la main (traits sur une grille de 24), sans bibliothèque.
const TRACES = {
  conditions: [
    'M2 7c1.7-2 3.3-2 5 0s3.3 2 5 0 3.3-2 5 0 3.3 2 5 0',
    'M2 12c1.7-2 3.3-2 5 0s3.3 2 5 0 3.3-2 5 0 3.3 2 5 0',
    'M2 17c1.7-2 3.3-2 5 0s3.3 2 5 0 3.3-2 5 0 3.3 2 5 0',
  ],
  session: [
    'M14 3.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z',
    'M7 13l4-3.5 3.5 2.5 3.5-1',
    'M4 16.5c5 1.5 11 1 16-2',
    'M3 21c1.5-1.5 3-1.5 4.5 0s3 1.5 4.5 0 3-1.5 4.5 0 3 1.5 4.5 0',
  ],
  carnet: ['M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z', 'M5 17a3 3 0 0 1 3-3h11', 'M9 8h6'],
  surfrider: ['M12 3c3.5 4.2 6 7.3 6 10.5a6 6 0 0 1-12 0C6 10.3 8.5 7.2 12 3z'],
  lieu: ['M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z', 'M12 7.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6z'],
}

/** Icône décorative : le texte voisin porte le sens, elle est cachée aux lecteurs d'écran. */
export default function Icone({ nom, taille = 20 }) {
  return (
    <svg
      className="icone"
      aria-hidden="true"
      focusable="false"
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {TRACES[nom].map((trace) => (
        <path key={trace} d={trace} />
      ))}
    </svg>
  )
}
