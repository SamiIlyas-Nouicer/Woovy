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
  materiel: ['M12 2c3 3 4.5 6.5 4.5 10S15 19 12 22c-3-3-4.5-6.5-4.5-10S9 5 12 2z', 'M12 2v20', 'M8 13h8'],
  surfrider: ['M12 3c3.5 4.2 6 7.3 6 10.5a6 6 0 0 1-12 0C6 10.3 8.5 7.2 12 3z'],
  dechets: ['M4 7h16', 'M9 7V4h6v3', 'M6 7l1 13h10l1-13', 'M10 11v6', 'M14 11v6'],
  hydrocarbures: ['M7 4h10v16H7z', 'M7 9h10', 'M7 15h10'],
  mousse: [
    'M4 14a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0z',
    'M12 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0z',
    'M14 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0z',
  ],
  eau_coloree: ['M12 3c3.5 4.2 6 7.3 6 10.5a6 6 0 0 1-12 0C6 10.3 8.5 7.2 12 3z', 'M6.5 14h11'],
  odeur: ['M8 4c-2 3 2 5 0 8s2 5 0 8', 'M12 4c-2 3 2 5 0 8s2 5 0 8', 'M16 4c-2 3 2 5 0 8s2 5 0 8'],
  algues: ['M5 19C5 10 10 5 19 5c0 9-5 14-14 14z', 'M5 19l8-8'],
  horloge: ['M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0z', 'M12 7v5l3 2'],
  vent: ['M3 9h10a3 3 0 1 0-3-3', 'M3 13h15a3 3 0 1 1-3 3', 'M3 17h7'],
  thermometre: ['M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0z', 'M12 10v7'],
  alerte: ['M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0z', 'M12 7v6', 'M12 16.5v.5'],
  sante: ['M5 7h14v13H5z', 'M9 7V4h6v3', 'M12 10.5v6', 'M9 13.5h6'],
  telecharger: ['M12 4v11', 'M7 11l5 5 5-5', 'M5 20h14'],
  partager: ['M12 15V4', 'M8 8l4-4 4 4', 'M5 12v7h14v-7'],
  micro: ['M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z', 'M6 11a6 6 0 0 0 12 0', 'M12 17v4', 'M9 21h6'],
  fleche: ['M12 20V4', 'M6 10l6-6 6 6'],
  etoile: ['M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9 6.6 19.8l1.1-6.1L3.2 9.4l6.1-.8z'],
  lecture: ['M5 6h14', 'M5 10h14', 'M5 14h9', 'M5 18h6'],
  voix: ['M4 10v4h3l5 4V6l-5 4z', 'M15.5 9a4 4 0 0 1 0 6', 'M18 6.5a8 8 0 0 1 0 11'],
  arret: ['M7 7h10v10H7z'],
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
