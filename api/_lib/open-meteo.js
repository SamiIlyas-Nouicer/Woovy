// Conditions de surf : appel aux API marine et météo d'Open-Meteo, puis fusion
// heure par heure au format de GET /api/conditions (voir docs/api.md).

export const URL_MARINE = 'https://marine-api.open-meteo.com/v1/marine'
export const URL_METEO = 'https://api.open-meteo.com/v1/forecast'
export const NOMBRE_HEURES = 48
export const SOURCE = { nom: 'Weather data by Open-Meteo.com', url: 'https://open-meteo.com/' }

// Conditions en mer : une demi-heure de cache sur le CDN, comme demandé pour l'appli.
export const CACHE_CONDITIONS = { 'Cache-Control': 'public, s-maxage=1800' }

// Clé de notre réponse → variable Open-Meteo.
const VARIABLES_MARINE = {
  vagues_m: 'wave_height',
  vagues_direction: 'wave_direction',
  vagues_periode_s: 'wave_period',
  houle_m: 'swell_wave_height',
  houle_direction: 'swell_wave_direction',
  houle_periode_s: 'swell_wave_period',
  eau_c: 'sea_surface_temperature',
  niveau_mer_m: 'sea_level_height_msl',
}
const VARIABLES_METEO = {
  air_c: 'temperature_2m',
  vent_noeuds: 'wind_speed_10m',
  vent_direction: 'wind_direction_10m',
  rafales_noeuds: 'wind_gusts_10m',
  code_meteo: 'weather_code',
  uv: 'uv_index',
}

const ENTREES_MARINE = Object.entries(VARIABLES_MARINE)
const ENTREES_METEO = Object.entries(VARIABLES_METEO)
const HORAIRE_MARINE = Object.values(VARIABLES_MARINE).join(',')
const HORAIRE_METEO = Object.values(VARIABLES_METEO).join(',')
const comparerIso = (a, b) => (a < b ? -1 : 1)

function lireCoordonnee(texte, limite) {
  if (texte === null || texte.trim() === '') return null
  const nombre = Number(texte)
  if (!Number.isFinite(nombre) || Math.abs(nombre) > limite) return null
  // Arrondi à 0,01° (environ 1 km) : les visiteurs d'un même spot partagent le cache.
  return Math.round(nombre * 100) / 100
}

/** Lit latitude et longitude dans l'adresse de la requête. */
export function lirePosition(parametres) {
  const latitude = lireCoordonnee(parametres.get('latitude'), 90)
  const longitude = lireCoordonnee(parametres.get('longitude'), 180)
  const erreurs = {}
  if (latitude === null) erreurs.latitude = 'Latitude invalide (entre -90 et 90).'
  if (longitude === null) erreurs.longitude = 'Longitude invalide (entre -180 et 180).'
  const valide = Object.keys(erreurs).length === 0
  return valide ? { valide, position: { latitude, longitude } } : { valide, erreurs }
}

function adresse(base, { latitude, longitude }, horaire, extra = {}) {
  const parametres = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    hourly: horaire,
    timezone: 'Europe/Paris',
    forecast_hours: String(NOMBRE_HEURES),
    ...extra,
  })
  return `${base}?${parametres}`
}

/** Adresses des deux API Open-Meteo pour une position. */
export function adressesOpenMeteo(position) {
  return {
    marine: adresse(URL_MARINE, position, HORAIRE_MARINE),
    meteo: adresse(URL_METEO, position, HORAIRE_METEO, { wind_speed_unit: 'kn' }),
    // Pluie des deux derniers jours et soleil du jour : une requête à part, pour ne pas décaler les 48 heures à venir.
    complement: `${URL_METEO}?${new URLSearchParams({
      latitude: String(position.latitude),
      longitude: String(position.longitude),
      hourly: 'precipitation',
      daily: 'sunrise,sunset',
      timezone: 'Europe/Paris',
      past_days: '2',
      forecast_days: '1',
    })}`,
  }
}

export const HEURES_DE_PLUIE = 48

/**
 * Cumul de pluie des 48 heures avant « maintenant » et soleil du jour.
 * Sans réponse ou sans heure : valeurs absentes (null), jamais d'erreur.
 */
export function lireComplement(reponse, maintenant) {
  const absent = { pluie_48h_mm: null, soleil: null }
  if (!reponse || !maintenant) return absent

  const temps = reponse.hourly?.time ?? []
  const pluies = reponse.hourly?.precipitation ?? []
  const passees = []
  for (let rang = 0; rang < temps.length; rang += 1) {
    if (temps[rang] < maintenant && typeof pluies[rang] === 'number') passees.push(pluies[rang])
  }
  let cumul = 0
  for (const pluie of passees.slice(-HEURES_DE_PLUIE)) cumul += pluie

  const rangJour = (reponse.daily?.time ?? []).indexOf(maintenant.slice(0, 10))
  return {
    pluie_48h_mm: passees.length > 0 ? Math.round(cumul * 10) / 10 : null,
    soleil: rangJour === -1 ? null : { lever: reponse.daily.sunrise[rangJour], coucher: reponse.daily.sunset[rangJour] },
  }
}

/** Valeurs d'une réponse Open-Meteo rangées par heure : { "2026-12-04T00:00": { vagues_m: 1.5 } }. */
function indexerParHeure(reponse, entrees) {
  const horaire = reponse?.hourly ?? {}
  const temps = horaire.time ?? []
  const index = new Map()
  for (let rang = 0; rang < temps.length; rang += 1) {
    const valeurs = {}
    for (const [cle, variable] of entrees) {
      valeurs[cle] = horaire[variable]?.[rang] ?? null
    }
    index.set(temps[rang], valeurs)
  }
  return index
}

const VIDE = Object.fromEntries(
  [...Object.keys(VARIABLES_MARINE), ...Object.keys(VARIABLES_METEO)].map((cle) => [cle, null]),
)

/** Fusionne les réponses marine et météo heure par heure. */
export function fusionnerConditions(marine, meteo) {
  const parMarine = indexerParHeure(marine, ENTREES_MARINE)
  const parMeteo = indexerParHeure(meteo, ENTREES_METEO)
  const heuresConnues = [...new Set([...parMeteo.keys(), ...parMarine.keys()])].sort(comparerIso)

  const heures = heuresConnues.slice(0, NOMBRE_HEURES).map((heure) => ({
    heure,
    ...VIDE,
    ...parMarine.get(heure),
    ...parMeteo.get(heure),
  }))

  return {
    position: {
      latitude: marine?.latitude ?? meteo?.latitude ?? null,
      longitude: marine?.longitude ?? meteo?.longitude ?? null,
    },
    actuel: heures[0] ?? null,
    heures,
    source: SOURCE,
  }
}

/** Erreur levée quand Open-Meteo ne répond pas correctement. */
export class ErreurOpenMeteo extends Error {
  constructor(message) {
    super(message)
    this.name = 'ErreurOpenMeteo'
  }
}

async function lireJsonOpenMeteo(url, chercher) {
  const reponse = await chercher(url)
  if (!reponse.ok) throw new ErreurOpenMeteo(`Open-Meteo a répondu ${reponse.status}`)
  return reponse.json()
}

/** Interroge les API en parallèle et renvoie les conditions fusionnées. Le complément (pluie, soleil) peut manquer. */
export async function chercherConditions(position, chercher = fetch) {
  const { marine, meteo, complement } = adressesOpenMeteo(position)
  const [reponseMarine, reponseMeteo, reponseComplement] = await Promise.all([
    lireJsonOpenMeteo(marine, chercher),
    lireJsonOpenMeteo(meteo, chercher),
    lireJsonOpenMeteo(complement, chercher).catch(() => null),
  ])
  const conditions = fusionnerConditions(reponseMarine, reponseMeteo)
  return { ...conditions, ...lireComplement(reponseComplement, conditions.actuel?.heure) }
}
