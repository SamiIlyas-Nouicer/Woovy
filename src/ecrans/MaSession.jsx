import { useEffect, useRef } from 'react'
import { ACTIVITES, POLLUTIONS, PRODUITS, SYMPTOMES, calculerDureeMinutes, formaterDuree } from '../../partage/session.js'
import CasesACocher from '../composants/CasesACocher.jsx'
import Champ from '../composants/Champ.jsx'
import Icone from '../composants/Icone.jsx'
import { spotsDe, villesConnues } from '../donnees/spots.js'
import { viseQualiteEau } from '../navigation.js'
import { TEXTES } from '../textes.js'
import Frequentation from './ma-session/Frequentation.jsx'
import { DUREES_RAPIDES } from './ma-session/formulaire.js'
import PartageSession from './partage/PartageSession.jsx'
import PlusDeDetails from './ma-session/PlusDeDetails.jsx'
import RaconteSession from './ma-session/RaconteSession.jsx'
import Recapitulatif from './ma-session/Recapitulatif.jsx'
import { useFormulaireSession } from './ma-session/useFormulaireSession.js'

const T = TEXTES.session

export default function MaSession() {
  const { valeurs, erreurs, etat, message, enregistree, modifier, choisirDuree, preremplir, envoyer, recommencer } =
    useFormulaireSession()
  const eau = useRef(null)

  // Arrivée par « Signaler ce que je vois » : on va droit à la qualité de l'eau.
  useEffect(() => {
    if (viseQualiteEau(globalThis.location.hash)) eau.current.querySelector('input').focus()
  }, [])

  if (etat === 'succes') {
    return (
      <section aria-labelledby="titre-ecran">
        <h1 id="titre-ecran">{T.titre}</h1>
        <p role="status" className="message message-succes">
          {T.succes}
        </p>
        <button type="button" className="bouton" onClick={recommencer}>
          {T.nouvelle}
        </button>
        <PartageSession session={enregistree} />
      </section>
    )
  }

  const champ = (nom, proprietes) => ({
    name: nom,
    value: valeurs[nom],
    erreur: erreurs[nom],
    onChange: (evenement) => modifier(nom, evenement.target.value),
    ...proprietes,
  })
  const duree = calculerDureeMinutes(valeurs.heure_debut, valeurs.heure_fin)
  const envoiEnCours = etat === 'envoi'
  const pseudo = (
    <Champ
      libelle={T.pseudo}
      aide={T.pseudo_aide}
      {...champ('pseudo', { type: 'text', autoComplete: 'nickname', autoCapitalize: 'none', maxLength: 30, required: true })}
    />
  )

  function soumettre(evenement) {
    evenement.preventDefault()
    // envoyer() gère lui-même ses erreurs : rien à attendre ici.
    void envoyer()
  }

  return (
    <section aria-labelledby="titre-ecran">
      <div className="titre-avec-badge">
        <h1 id="titre-ecran">{T.titre}</h1>
        <span className="badge">{T.badge}</span>
      </div>
      <p className="intro">{T.intro}</p>

      <div className="session-page">
      <form className="formulaire session-formulaire" noValidate onSubmit={soumettre}>
        <div className="formulaire session-essentiel">
          <div className="carte-session">
            <CasesACocher
              legende={T.combien}
              codes={DUREES_RAPIDES}
              libelles={TEXTES.durees}
              unique
              pastilles
              nom="duree_rapide"
              cochees={[String(duree)]}
              onChange={(minutes) => choisirDuree(Number(minutes))}
            />
            <p className="carte-session-jour">{`${T.aujourdhui} · ${valeurs.heure_debut} – ${valeurs.heure_fin}`}</p>
          </div>
          <div className="carte-session carte-eau" ref={eau}>
            <CasesACocher
              legende={T.qualite_eau}
              aide={T.qualite_eau_aide}
              codes={POLLUTIONS}
              libelles={TEXTES.pollutions}
              icones
              pastilles
              cochees={valeurs.pollutions}
              onChange={(liste) => modifier('pollutions', liste)}
            />
          </div>
          <details className="dicter">
            <summary className="bouton-secondaire">
              <Icone nom="micro" taille={18} />
              {T.dicter}
            </summary>
            <RaconteSession preremplir={preremplir} />
          </details>
        </div>

        {/* Tout le reste de la fiche Surfrider : replié sur téléphone comme sur grand écran. */}
        <PlusDeDetails erreurs={erreurs}>
          {pseudo}
          <div className="rangee">
            <Champ
              libelle={T.ville}
              suggestions={villesConnues()}
              {...champ('ville', { type: 'text', maxLength: 80, required: true })}
            />
            <Champ
              libelle={T.spot}
              suggestions={spotsDe(valeurs.ville)}
              {...champ('spot', { type: 'text', maxLength: 80, required: true })}
            />
          </div>
          <Champ libelle={T.date} {...champ('date_session', { type: 'date', required: true })} />
          <div className="rangee">
            <Champ libelle={T.heure_debut} {...champ('heure_debut', { type: 'time', required: true })} />
            <Champ libelle={T.heure_fin} {...champ('heure_fin', { type: 'time', required: true })} />
          </div>
          <p className="duree">
            {T.duree} : <output>{duree ? formaterDuree(duree) : '--:--'}</output>
          </p>
          <CasesACocher
            legende={T.activite}
            codes={ACTIVITES}
            libelles={TEXTES.activites}
            unique
            nom="activite"
            cochees={[valeurs.activite]}
            onChange={(code) => modifier('activite', code)}
          />
          <Frequentation valeurs={valeurs} modifier={modifier} />
          <CasesACocher
            legende={T.produits}
            codes={PRODUITS}
            libelles={TEXTES.produits}
            cochees={valeurs.produits}
            onChange={(liste) => modifier('produits', liste)}
          />
          {valeurs.produits.includes('autre') && (
            <Champ libelle={T.produit_autre} {...champ('produit_autre', { type: 'text', maxLength: 80, required: true })} />
          )}
          <CasesACocher
            legende={T.symptomes}
            codes={SYMPTOMES}
            libelles={TEXTES.symptomes}
            pastilles
            cochees={valeurs.symptomes}
            onChange={(liste) => modifier('symptomes', liste)}
          />
          <Champ libelle={T.observations} multiligne rows={3} {...champ('observations', { maxLength: 500 })} />
        </PlusDeDetails>

        <div className="session-envoi">
          {message && (
            <p role="alert" className="message message-erreur">
              {message}
            </p>
          )}
          <button type="submit" className="bouton" disabled={envoiEnCours}>
            {envoiEnCours ? T.envoi : T.enregistrer}
          </button>
        </div>
      </form>
      <Recapitulatif valeurs={valeurs} duree={duree} />
      </div>
    </section>
  )
}
