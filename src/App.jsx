import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import Onglets from './composants/Onglets.jsx'
import Ouverture from './composants/Ouverture.jsx'
import PuceSpot from './composants/PuceSpot.jsx'
import logo from '../package_design/Brandak/logo_woovy_rond.png'
import { ECRANS_AVEC_SPOT, hashDe, useEcran } from './navigation.js'
import { ouvertureAMontrer, retenirOuverture } from './ouverture.js'
import { TEXTES } from './textes.js'

// Chaque écran est chargé à la demande : le téléphone ne télécharge et ne garde
// en mémoire que ce qui est affiché.
const ECRANS = {
  conditions: lazy(() => import('./ecrans/Conditions.jsx')),
  session: lazy(() => import('./ecrans/MaSession.jsx')),
  carnet: lazy(() => import('./ecrans/MonCarnet.jsx')),
  surfrider: lazy(() => import('./ecrans/EspaceSurfrider.jsx')),
  eau: lazy(() => import('./ecrans/QualiteEau.jsx')),
  materiel: lazy(() => import('./ecrans/MonMateriel.jsx')),
  legerete: lazy(() => import('./ecrans/Legerete.jsx')),
  aide: lazy(() => import('./ecrans/Aide.jsx')),
}

function LienPied({ ecran, ecranActif, children }) {
  return (
    <a href={hashDe(ecran)} aria-current={ecran === ecranActif ? 'page' : undefined}>
      {children}
    </a>
  )
}

export default function App() {
  const ecran = useEcran()
  const Ecran = ECRANS[ecran]
  const [ouverture, setOuverture] = useState(() => ouvertureAMontrer(globalThis.localStorage))

  const fermerOuverture = useCallback(() => {
    retenirOuverture(globalThis.localStorage)
    setOuverture(false)
    document.getElementById('contenu')?.focus()
  }, [])

  useEffect(() => {
    document.title = `${TEXTES.nav[ecran] ?? TEXTES[ecran].titre} — ${TEXTES.appli.nom}`
  }, [ecran])

  return (
    <>
      {ouverture && <Ouverture onFin={fermerOuverture} />}
      <a className="lien-evitement" href="#contenu">
        {TEXTES.appli.aller_au_contenu}
      </a>
      <header className="entete">
        <p className="entete-nom">
          <img src={logo} alt="" width="36" height="36" decoding="async" />
          {TEXTES.appli.nom}
        </p>
        {ECRANS_AVEC_SPOT.includes(ecran) && <PuceSpot />}
        {/* Onglets du bas sur téléphone, navigation dans l'en-tête à partir de 900 px. */}
        <Onglets ecranActif={ecran} />
        <a href={hashDe('materiel')} aria-current={ecran === 'materiel' ? 'page' : undefined}>
          {TEXTES.nav.materiel}
        </a>
      </header>
      <main id="contenu" tabIndex={-1}>
        <Suspense fallback={<p role="status">{TEXTES.appli.chargement}</p>}>
          <Ecran />
        </Suspense>
      </main>
      <footer className="pied" aria-label={TEXTES.pied.libelle}>
        <LienPied ecran="eau" ecranActif={ecran}>
          {TEXTES.eau.titre}
        </LienPied>
        <LienPied ecran="legerete" ecranActif={ecran}>
          {TEXTES.pied.legerete}
        </LienPied>
        <LienPied ecran="aide" ecranActif={ecran}>
          {TEXTES.aide.titre}
        </LienPied>
      </footer>
    </>
  )
}
