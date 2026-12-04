import { Suspense, lazy, useId, useMemo, useState } from 'react'
import { dateDuJourParis } from '../../partage/session.js'
import EtatChargement from '../composants/EtatChargement.jsx'
import Icone from '../composants/Icone.jsx'
import { SPOTS } from '../donnees/spots.js'
import { TEXTES, remplir } from '../textes.js'
import {
  PERIODES,
  PERIODE_PAR_DEFAUT,
  formaterHeures,
  formaterNombre,
  libelleDate,
  adresseExport, parametresApi,
  serieHebdomadaire, } from './surfrider/calculs.js'
import TableauSignalements from './surfrider/TableauSignalements.jsx'
import TableauSpots from './surfrider/TableauSpots.jsx'
import { useDonneesSurfrider } from './surfrider/useDonneesSurfrider.js'

// La carte (Leaflet) et les graphiques ne sont téléchargés qu'au moment de les afficher.
const CarteSpots = lazy(() => import('./surfrider/CarteSpots.jsx'))
const GraphiqueExposition = lazy(() => import('./surfrider/GraphiqueExposition.jsx'))
const GraphiqueSemaines = lazy(() => import('./surfrider/GraphiqueSemaines.jsx'))

const T = TEXTES.surfrider

function Filtres({ filtres, onChange }) {
  const id = useId()
  return (
    <div className="rangee surfrider-filtres">
      <div className="champ">
        <label htmlFor={`${id}-spot`}>{T.choix_spot}</label>
        <select
          id={`${id}-spot`}
          value={filtres.spot ? SPOTS.indexOf(filtres.spot) : ''}
          onChange={(evenement) => onChange({ ...filtres, spot: SPOTS[evenement.target.value] ?? null })}
        >
          <option value="">{T.tous_spots}</option>
          {SPOTS.map((spot, rang) => (
            <option key={`${spot.ville}-${spot.spot}`} value={rang}>
              {`${spot.spot} (${spot.ville})`}
            </option>
          ))}
        </select>
      </div>
      <div className="champ">
        <label htmlFor={`${id}-periode`}>{T.filtre_periode}</label>
        <select
          id={`${id}-periode`}
          value={filtres.periode}
          onChange={(evenement) => onChange({ ...filtres, periode: evenement.target.value })}
        >
          {Object.keys(PERIODES).map((periode) => (
            <option key={periode} value={periode}>
              {T.periodes[periode]}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function Tuile({ titre, icone, valeur, teinte }) {
  return (
    <div className={`tuile tuile-${teinte}`}>
      <dt>
        {titre}
        <Icone nom={icone} taille={18} />
      </dt>
      <dd>{valeur}</dd>
    </div>
  )
}

function Chiffres({ statistiques }) {
  const { periode } = statistiques
  return (
    <section aria-labelledby="titre-chiffres">
      <h2 id="titre-chiffres" className="visuellement-cache">
        {T.chiffres}
      </h2>
      <p className="intro">{remplir(T.du_au, { du: libelleDate(periode.du), au: libelleDate(periode.au) })}</p>
      <dl className="chiffres tuiles">
        <Tuile titre={T.sessions} icone="session" teinte="bleu" valeur={formaterNombre(statistiques.total_sessions)} />
        <Tuile titre={T.heures} icone="horloge" teinte="bleu" valeur={formaterHeures(statistiques.duree_totale_minutes)} />
        <Tuile titre={T.tuile_signalements} icone="alerte" teinte="jaune" valeur={formaterNombre(statistiques.signalements)} />
        <Tuile
          titre={T.tuile_symptomes}
          icone="sante"
          teinte="violet"
          valeur={formaterNombre(statistiques.sessions_avec_symptomes)}
        />
      </dl>
    </section>
  )
}

function Graphiques({ statistiques }) {
  const serie = useMemo(() => serieHebdomadaire(statistiques), [statistiques])
  const spotsPlaces = useMemo(
    () => statistiques.par_spot.filter(({ latitude, longitude }) => latitude !== null && longitude !== null),
    [statistiques],
  )
  const attente = <p role="status">{TEXTES.appli.chargement}</p>

  return (
    <div className="surfrider-grille">
      <section className="carte-surfrider" aria-labelledby="titre-carte">
        <h2 id="titre-carte">{T.carte}</h2>
        <p className="intro">{T.carte_aide}</p>
        <Suspense fallback={<p role="status">{T.carte_chargement}</p>}>
          <CarteSpots spots={spotsPlaces} />
        </Suspense>
        <TableauSpots spots={statistiques.par_spot} />
      </section>
      <section className="carte-surfrider" aria-labelledby="titre-semaines">
        <h2 id="titre-semaines">{T.par_semaine}</h2>
        <p className="intro">{T.huit_semaines}</p>
        <Suspense fallback={attente}>
          <GraphiqueSemaines serie={serie} cle="sessions" forme="courbe" titre={T.par_semaine} />
        </Suspense>
      </section>
      <section className="carte-surfrider" aria-labelledby="titre-temps-moyen">
        <h2 id="titre-temps-moyen">{T.temps_moyen}</h2>
        <p className="intro">{T.temps_moyen_aide}</p>
        <Suspense fallback={attente}>
          <GraphiqueSemaines serie={serie} cle="moyenne" forme="barres" titre={T.temps_moyen} unite=" min" />
        </Suspense>
      </section>
      <section className="carte-surfrider" aria-labelledby="titre-exposition">
        <h2 id="titre-exposition">{T.exposition}</h2>
        <Suspense fallback={attente}>
          <GraphiqueExposition statistiques={statistiques} />
        </Suspense>
      </section>
    </div>
  )
}

function Tableau({ statistiques, signalements }) {
  return (
    <>
      <Chiffres statistiques={statistiques} />
      {statistiques.total_sessions === 0 ? <p>{T.aucune_session}</p> : <Graphiques statistiques={statistiques} />}
      <section className="carte-surfrider" aria-labelledby="titre-signalements">
        <h2 id="titre-signalements">{T.derniers_signalements}</h2>
        <p className="intro">{T.signalements_aide}</p>
        <TableauSignalements signalements={signalements} />
      </section>
    </>
  )
}

export default function EspaceSurfrider() {
  const [filtres, setFiltres] = useState({ spot: null, periode: PERIODE_PAR_DEFAUT })
  const parametres = useMemo(() => parametresApi(filtres, dateDuJourParis()), [filtres])
  const { phase, statistiques, signalements, message, recharger } = useDonneesSurfrider(parametres)

  return (
    <section aria-labelledby="titre-ecran" className="surfrider">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>
      <Filtres filtres={filtres} onChange={setFiltres} />

      <EtatChargement phase={phase} message={message} recharger={recharger} />
      {phase === 'pret' && <Tableau statistiques={statistiques} signalements={signalements} />}

      <p className="export">
        <a className="bouton" href={adresseExport(parametres)} download>
          <Icone nom="telecharger" />
          {T.export}
        </a>
        <span className="intro">{T.export_aide}</span>
      </p>
    </section>
  )
}
