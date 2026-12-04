import { MESSAGES_HTTP, creerFonction, repondreErreur, repondreJson } from './_lib/http.js'
import { lirePosition } from './_lib/open-meteo.js'
import { CACHE_WEBCAM, chercherWebcam } from './_lib/windy.js'

export const MESSAGE_WEBCAM = 'La webcam ne répond pas pour le moment.'

async function lireWebcamProche(request) {
  const { valide, position, erreurs } = lirePosition(new URL(request.url).searchParams)
  if (!valide) return repondreErreur(MESSAGES_HTTP.invalide, 400, erreurs)

  // Sans clé Windy, pas de webcam : l'appli garde son emplacement réservé.
  const cle = process.env.WINDY_API_KEY
  if (!cle) return repondreJson({ webcam: null })

  try {
    return repondreJson({ webcam: await chercherWebcam(position, cle) }, 200, CACHE_WEBCAM)
  } catch (erreur) {
    // Windy en erreur ou injoignable : ce n'est pas une panne de notre serveur.
    console.error(erreur.message)
    return repondreErreur(MESSAGE_WEBCAM, 502)
  }
}

export default creerFonction({ GET: lireWebcamProche })
