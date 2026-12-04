import { ONGLETS, hashDe } from '../navigation.js'
import { TEXTES } from '../textes.js'
import Icone from './Icone.jsx'

/** Barre d'onglets du bas de l'écran. */
export default function Onglets({ ecranActif }) {
  return (
    <nav className="onglets" aria-label={TEXTES.nav.libelle}>
      <ul>
        {ONGLETS.map((ecran) => (
          <li key={ecran}>
            <a href={hashDe(ecran)} aria-current={ecran === ecranActif ? 'page' : undefined}>
              <Icone nom={ecran} />
              {TEXTES.nav[ecran]}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
