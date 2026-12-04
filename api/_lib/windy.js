// Webcam la plus proche d'un spot, par l'API Webcams de Windy (v3).
// La clé WINDY_API_KEY reste côté serveur. Les adresses d'image de l'offre
// gratuite expirent au bout de 10 minutes : cache court.
export const URL_WINDY = 'https://api.windy.com/webcams/api/v3/webcams'
export const RAYON_KM = 30
export const CACHE_WEBCAM = { 'Cache-Control': 'public, s-maxage=300' }

const TAILLE_PAR_DEFAUT = { width: 400, height: 224 }

/** Adresse de la recherche des webcams autour d'une position. */
export function adresseWindy({ latitude, longitude }) {
  const parametres = new URLSearchParams({
    nearby: `${latitude},${longitude},${RAYON_KM}`,
    limit: '10',
    include: 'images,location,urls',
  })
  return `${URL_WINDY}?${parametres}`
}

/** Vrai pour une adresse https de windy.com ou d'un de ses sous-domaines. */
export function estAdresseWindy(adresse) {
  try {
    const { protocol, hostname } = new URL(adresse)
    return protocol === 'https:' && (hostname === 'windy.com' || hostname.endsWith('.windy.com'))
  } catch {
    return false
  }
}

const ecart = (position, lieu) =>
  (position.latitude - (lieu?.latitude ?? Infinity)) ** 2 + (position.longitude - (lieu?.longitude ?? Infinity)) ** 2

/**
 * Webcam la plus proche dans la réponse de Windy, au format de GET /api/webcam,
 * ou null si aucune n'a une image et un lien venant bien de Windy.
 */
export function lireWebcam(corps, position) {
  if (!Array.isArray(corps?.webcams)) return null
  let proche = null
  let meilleurEcart = Infinity
  for (const webcam of corps.webcams) {
    const distance = ecart(position, webcam?.location)
    if (proche && distance >= meilleurEcart) continue
    if (!estAdresseWindy(webcam?.images?.current?.preview) || !estAdresseWindy(webcam?.urls?.detail)) continue
    proche = webcam
    meilleurEcart = distance
  }
  if (!proche) return null
  const taille = proche.images.sizes?.preview
  return {
    titre: String(proche.title ?? ''),
    image: proche.images.current.preview,
    largeur: taille?.width ?? TAILLE_PAR_DEFAUT.width,
    hauteur: taille?.height ?? TAILLE_PAR_DEFAUT.height,
    lien: proche.urls.detail,
  }
}

/** Interroge Windy et renvoie la webcam la plus proche, ou null. Lève une erreur si Windy échoue. */
export async function chercherWebcam(position, cle, chercher = fetch) {
  const reponse = await chercher(adresseWindy(position), { headers: { 'x-windy-api-key': cle } })
  if (!reponse.ok) throw new Error(`Windy a répondu ${reponse.status}`)
  return lireWebcam(await reponse.json(), position)
}
