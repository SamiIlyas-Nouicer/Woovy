import { useEffect, useState } from 'react'
import { calculerDureeMinutes, validerSession } from '../../../partage/session.js'
import { appelerApi } from '../../client-api.js'
import { ecouterSpot } from '../../spot-choisi.js'
import { TEXTES } from '../../textes.js'
import { avecCoordonnees, ecrireMemoire, lireMemoire, plageDepuisDuree, valeursInitiales } from './formulaire.js'
import { appliquerChamps } from './raconte.js'

const nouvellesValeurs = () => valeursInitiales(new Date(), lireMemoire(globalThis.localStorage))

/** État du formulaire « Ma session » : saisie, validation et envoi à l'API. */
export function useFormulaireSession() {
  const [valeurs, setValeurs] = useState(nouvellesValeurs)
  // Pseudo déjà connu à l'ouverture : son champ passe dans « Plus de détails ».
  const [pseudoRetenu] = useState(() => lireMemoire(globalThis.localStorage).pseudo !== '')
  const [erreurs, setErreurs] = useState({})
  const [etat, setEtat] = useState('saisie')
  const [message, setMessage] = useState('')
  // Session qui vient d'être enregistrée, pour la carte à partager.
  const [enregistree, setEnregistree] = useState(null)

  // Le spot choisi dans l'en-tête remplit la ville et le spot du formulaire.
  useEffect(() => ecouterSpot(({ ville, spot }) => setValeurs((avant) => ({ ...avant, ville, spot }))), [])

  const modifier = (champ, valeur) => setValeurs((avant) => ({ ...avant, [champ]: valeur }))

  /** Pastille de durée : la session vient de finir et a duré `minutes`. */
  const choisirDuree = (minutes) => setValeurs((avant) => ({ ...avant, ...plageDepuisDuree(new Date(), minutes) }))

  const signalerErreurs = (champs, texte) => {
    setErreurs(champs)
    setMessage(texte)
    setEtat('saisie')
  }

  async function envoyer() {
    const saisie = avecCoordonnees(valeurs)
    const { valide, erreurs: champs } = validerSession(saisie)
    if (!valide) return signalerErreurs(champs, TEXTES.session.erreur_champs)

    setEtat('envoi')
    setErreurs({})
    setMessage('')
    try {
      const { session } = await appelerApi('/api/sessions', { methode: 'POST', corps: saisie })
      ecrireMemoire(globalThis.localStorage, session)
      const minutes = calculerDureeMinutes(saisie.heure_debut, saisie.heure_fin)
      setEnregistree({ ...saisie, duree_minutes: minutes, ...session })
      setEtat('succes')
    } catch (erreur) {
      signalerErreurs(erreur.champs, erreur.message)
    }
  }

  /** Préremplit le formulaire avec les champs reconnus, sans l'envoyer. Renvoie les champs remplis. */
  function preremplir(champs) {
    const { valeurs: suivantes, remplis } = appliquerChamps(valeurs, champs)
    setValeurs(suivantes)
    return remplis
  }

  function recommencer() {
    setValeurs(nouvellesValeurs())
    setErreurs({})
    setMessage('')
    setEtat('saisie')
  }

  return { valeurs, erreurs, etat, message, enregistree, pseudoRetenu, modifier, choisirDuree, preremplir, envoyer, recommencer }
}
