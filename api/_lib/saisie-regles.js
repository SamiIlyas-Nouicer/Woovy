// Repli sans IA de POST /api/saisie (docs/api.md) : quelques règles simples
// pour reconnaître le spot, la ville, la durée ou les heures dans un récit.
// Les champs trouvés passent ensuite par validerChampsPartiels.
import { SPOTS, normaliser } from '../../src/donnees/spots.js'

const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6 }
const EN_PLUS = { demie: 30, quart: 15 }
const NOMBRE = String.raw`(\d{1,2}|${Object.keys(NOMBRES).join('|')})`
const HEURE = String.raw`(\d{1,2})\s*h\s*(\d{2})?`

const PLAGE = new RegExp(String.raw`\b(?:de|entre)\s+${HEURE}\s+(?:a|et)\s+${HEURE}`)
const HEURE_GLOBALE = new RegExp(String.raw`\b${HEURE}\b`, 'g')
const HEURES_LETTRES = new RegExp(String.raw`\b${NOMBRE}\s+heures?(?:\s+et\s+(demie|quart))?\b`)
const MINUTES = /\b(\d{1,3})\s*(?:min|minutes?)\b/
const TROIS_QUARTS = /\btrois\s+quarts?\s+d\s*heure\b/
const DEMI_HEURE = /\bdemi\s+heure\b/
const MOMENT_AVANT = /\b(?:a|vers|des)\s+$/

const enNombre = (mot) => NOMBRES[mot] ?? Number(mot)
const enHeure = (heures, minutes) => `${heures.padStart(2, '0')}:${(minutes ?? '00').padStart(2, '0')}`

/** Mots du texte, sans accents ni ponctuation, séparés par une espace. */
function mots(texte) {
  return normaliser(texte)
    .replaceAll(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Noms des spots et des villes normalisés une seule fois, au chargement.
const LIEUX = SPOTS.map((lieu) => ({ ...lieu, motsSpot: ` ${mots(lieu.spot)} `, motsVille: ` ${mots(lieu.ville)} ` }))

/** Heure précédée de « à », « vers » ou « dès » : un moment, pas une durée. */
function estUnMoment(texte, index) {
  return MOMENT_AVANT.test(texte.slice(0, index))
}

function dureeEnChiffres(texte) {
  for (const trouve of texte.matchAll(HEURE_GLOBALE)) {
    if (!estUnMoment(texte, trouve.index)) return Number(trouve[1]) * 60 + Number(trouve[2] ?? 0)
  }
  return null
}

/**
 * Durée en minutes lue dans le texte (« 1h30 », « 45 min », « une heure et
 * demie », « trois quarts d'heure »), ou null.
 * @param {string} texte texte déjà passé par mots()
 */
export function lireDuree(texte) {
  const enChiffres = dureeEnChiffres(texte)
  if (enChiffres !== null) return enChiffres

  const minutes = MINUTES.exec(texte)
  if (minutes) return Number(minutes[1])

  const heures = HEURES_LETTRES.exec(texte)
  if (heures) {
    const enPlus = EN_PLUS[heures[2]] ?? 0
    return enNombre(heures[1]) * 60 + enPlus
  }
  if (TROIS_QUARTS.test(texte)) return 45
  return DEMI_HEURE.test(texte) ? 30 : null
}

/** Ville et spot de la liste cités dans le texte (texte déjà passé par mots()) : toujours les deux, ou rien. */
export function lireLieu(texte) {
  const entoure = ` ${texte} `
  let premierSpot = null
  let premiereVille = null
  for (const lieu of LIEUX) {
    const aSpot = entoure.includes(lieu.motsSpot)
    if (aSpot) {
      if (entoure.includes(lieu.motsVille)) return { ville: lieu.ville, spot: lieu.spot }
      if (!premierSpot) premierSpot = lieu
    } else if (!premiereVille && entoure.includes(lieu.motsVille)) {
      premiereVille = lieu
    }
  }
  const lieu = premierSpot ?? premiereVille
  return lieu ? { ville: lieu.ville, spot: lieu.spot } : {}
}

/**
 * Ramène la ville et le spot proposés (« la Grande Plage de Biarritz ») à un
 * lieu de la liste. Si la proposition n'en cite aucun, on cherche dans le récit.
 */
export function avecLieuConnu(champs, recit) {
  const propose = lireLieu(mots(`${champs.spot ?? ''} ${champs.ville ?? ''}`))
  const connu = propose.spot ? propose : lireLieu(mots(recit))
  return { ...champs, ...connu }
}

/**
 * Champs reconnus dans un récit, sans IA : lieu, puis heures de début et de
 * fin (« de 8h à 9h30 ») ou durée. Les champs non reconnus sont absents.
 */
export function champsParRegles(recit) {
  const texte = mots(recit)
  const champs = lireLieu(texte)

  const plage = PLAGE.exec(texte)
  if (plage) {
    champs.heure_debut = enHeure(plage[1], plage[2])
    champs.heure_fin = enHeure(plage[3], plage[4])
    return champs
  }
  const duree = lireDuree(texte)
  if (duree) champs.duree_minutes = duree
  return champs
}
