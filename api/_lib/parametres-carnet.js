// Paramètres de GET /api/sessions : le carnet d'un surfeur (docs/api.md).
import { validerPseudo } from '../../partage/session.js'

export const LIMITE = { min: 1, max: 200, parDefaut: 50 }
export const MESSAGE_LIMITE = `Nombre entier entre ${LIMITE.min} et ${LIMITE.max} attendu.`

function validerLimite(brut) {
  if (brut === null || brut.trim() === '') return { valeur: LIMITE.parDefaut }
  const nombre = /^\d+$/.test(brut.trim()) ? Number(brut) : Number.NaN
  const valide = nombre >= LIMITE.min && nombre <= LIMITE.max
  return valide ? { valeur: nombre } : { erreur: MESSAGE_LIMITE }
}

/**
 * Valide les paramètres de la requête du carnet.
 * @param {URLSearchParams} parametres
 * @returns {{ valide: boolean, filtre: { pseudo: string, limite: number }|null, erreurs: Record<string, string> }}
 */
export function lireFiltreCarnet(parametres) {
  const resultats = {
    pseudo: validerPseudo(parametres.get('pseudo') ?? ''),
    limite: validerLimite(parametres.get('limite')),
  }
  const filtre = {}
  const erreurs = {}
  for (const [champ, { valeur, erreur }] of Object.entries(resultats)) {
    if (erreur) erreurs[champ] = erreur
    else filtre[champ] = valeur
  }
  const valide = Object.keys(erreurs).length === 0
  return { valide, filtre: valide ? filtre : null, erreurs }
}
