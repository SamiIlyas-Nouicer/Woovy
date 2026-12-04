import { MESSAGES_HTTP, creerFonction, repondreErreur, repondreJson } from './_lib/http.js'
import { CACHE_CONDITIONS, chercherConditions, lirePosition } from './_lib/open-meteo.js'

export const MESSAGE_INDISPONIBLE = 'Les conditions sont indisponibles pour le moment. Réessaie dans un instant.'

async function lireConditions(request) {
  const { valide, position, erreurs } = lirePosition(new URL(request.url).searchParams)
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  try {
    // « webcam » dit seulement si GET /api/webcam peut répondre : la clé ne sort pas d'ici.
    const webcam = Boolean(process.env.WINDY_API_KEY)
    return repondreJson({ ...(await chercherConditions(position)), webcam }, 200, CACHE_CONDITIONS)
  } catch (erreur) {
    // Open-Meteo en erreur ou injoignable : ce n'est pas une panne de notre serveur.
    console.error(erreur)
    return repondreErreur(MESSAGE_INDISPONIBLE, 502)
  }
}

export default creerFonction({ GET: lireConditions })
