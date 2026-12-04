// Déroulé de POST /api/saisie (docs/api.md) : API Claude si la clé existe,
// sinon ou en cas d'erreur, repli sans IA. Dans les deux cas, chaque champ
// passe par validerChampsPartiels. Le récit n'est ni gardé ni journalisé.
import { MAX_RECIT, MESSAGES, dateDuJourParis, validerChampsPartiels } from '../../partage/session.js'
import { demanderChampsIa } from './saisie-ia.js'
import { avecLieuConnu, champsParRegles } from './saisie-regles.js'

/** Lit le corps de la requête : { valide, texte } ou { valide: false, erreurs }. */
export function lireDemandeSaisie(corps) {
  const texte = typeof corps?.texte === 'string' ? corps.texte.trim() : ''
  if (texte === '') return { valide: false, erreurs: { texte: MESSAGES.requis } }
  if (texte.length > MAX_RECIT) return { valide: false, erreurs: { texte: MESSAGES.texte_long } }
  return { valide: true, texte }
}

async function champsDeClaude({ cle, texte, maintenant, envoyer }) {
  try {
    return await demanderChampsIa({ cle, recit: texte, dateDuJour: dateDuJourParis(maintenant), envoyer })
  } catch (erreur) {
    // Seul le message d'erreur est journalisé, jamais le récit.
    console.error(erreur.message)
    return null
  }
}

/**
 * Champs du formulaire tirés du récit, au format de la réponse de l'API.
 * @param {{ texte: string, cle?: string, maintenant?: Date, envoyer?: typeof fetch }} options
 */
export async function obtenirChamps({ texte, cle, maintenant = new Date(), envoyer }) {
  const proposes = cle ? await champsDeClaude({ cle, texte, maintenant, envoyer }) : null
  if (proposes) return { champs: validerChampsPartiels(avecLieuConnu(proposes, texte), { maintenant }), source: 'ia' }
  return { champs: validerChampsPartiels(champsParRegles(texte), { maintenant }), source: 'regles' }
}
