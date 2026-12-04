import {
  ACTIVITES,
  COMPTEURS,
  POLLUTIONS,
  PRODUITS,
  SYMPTOMES,
  calculerDureeMinutes,
  formaterDuree,
} from '../../partage/session.js'
import Cases from '../composants/Cases.jsx'
import Champ from '../composants/Champ.jsx'
import Compteur from '../composants/Compteur.jsx'
import Volet from '../composants/Volet.jsx'
import { spotsDe, villesConnues } from '../donnees/spots.js'
import { TEXTES } from '../textes.js'
import { useFormulaireSession } from './ma-session/useFormulaireSession.js'

const T = TEXTES.session
// La liste des villes ne change pas : calculée une fois, pas à chaque frappe.
const VILLES = villesConnues()
const BATEAUX = ['bateaux_peche', 'bateaux_loisir', 'bateaux_voile']
const PERSONNES = ['baigneurs', 'pratiquants_nautiques']
const CHAMPS_MILIEU = ['pollutions', 'symptomes', 'observations']

export default function MaSession() {
  const { valeurs, erreurs, etat, message, modifier, envoyer, recommencer } = useFormulaireSession()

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
  // Pour les composants qui renvoient directement la nouvelle valeur.
  const lie = (nom) => ({ nom, valeur: valeurs[nom], erreur: erreurs[nom], onChange: (valeur) => modifier(nom, valeur) })
  const compteur = (nom) => <Compteur key={nom} libelle={T[nom]} maximum={COMPTEURS[nom]} {...lie(nom)} />
  const enErreur = (noms) => noms.some((nom) => erreurs[nom])

  const duree = calculerDureeMinutes(valeurs.heure_debut, valeurs.heure_fin)
  const envoiEnCours = etat === 'envoi'

  function soumettre(evenement) {
    evenement.preventDefault()
    // envoyer() gère lui-même ses erreurs : rien à attendre ici.
    void envoyer()
  }

  return (
    <section aria-labelledby="titre-ecran">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <form className="formulaire" noValidate onSubmit={soumettre}>
        <Champ
          libelle={T.pseudo}
          aide={T.pseudo_aide}
          {...champ('pseudo', { type: 'text', autoComplete: 'nickname', autoCapitalize: 'none', maxLength: 30, required: true })}
        />
        <div className="rangee">
          <Champ
            libelle={T.ville}
            suggestions={VILLES}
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

        <Cases legende={T.activite} codes={ACTIVITES} libelles={TEXTES.activites} unique {...lie('activite')} />
        <Cases legende={T.produits} codes={PRODUITS} libelles={TEXTES.produits} {...lie('produits')} />
        {valeurs.produits.includes('autre') && (
          <Champ libelle={T.produit_autre} {...champ('produit_autre', { type: 'text', maxLength: 80, required: true })} />
        )}

        <Volet titre={T.frequentation} enErreur={enErreur(Object.keys(COMPTEURS))}>
          {PERSONNES.map(compteur)}
          <fieldset className="groupe">
            <legend>{T.bateaux}</legend>
            {BATEAUX.map(compteur)}
          </fieldset>
        </Volet>

        <Volet titre={T.milieu} enErreur={enErreur(CHAMPS_MILIEU)}>
          <Cases legende={T.pollutions} codes={POLLUTIONS} libelles={TEXTES.pollutions} {...lie('pollutions')} />
          <Cases legende={T.symptomes} codes={SYMPTOMES} libelles={TEXTES.symptomes} {...lie('symptomes')} />
          <Champ libelle={T.observations} multiligne rows={3} {...champ('observations', { maxLength: 500 })} />
        </Volet>

        {message && (
          <p role="alert" className="message message-erreur">
            {message}
          </p>
        )}
        <button type="submit" className="bouton" disabled={envoiEnCours}>
          {envoiEnCours ? T.envoi : T.enregistrer}
        </button>
      </form>
    </section>
  )
}
