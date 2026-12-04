import { SPOTS, trouverSpot } from '../../donnees/spots.js'
import { ecrireMemoire, lireMemoire } from '../ma-session/formulaire.js'
import { TEXTES } from '../../textes.js'

const T = TEXTES.conditions

// Écart sous lequel on considère que la mer ne bouge plus (en mètres par heure).
const SEUIL_ETALE_M = 0.05

const POINTS_CARDINAUX = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO']

/** 299 → « ONO ». La direction est celle d'où viennent la houle ou le vent. */
export function pointCardinal(degres) {
  if (degres === null || degres === undefined) return null
  const secteur = Math.round((((degres % 360) + 360) % 360) / 22.5) % 16
  return POINTS_CARDINAUX[secteur]
}

const FORMATS_NOMBRE = new Map()

function formateurNombre(decimales) {
  let formateur = FORMATS_NOMBRE.get(decimales)
  if (!formateur) {
    formateur = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: decimales })
    FORMATS_NOMBRE.set(decimales, formateur)
  }
  return formateur
}

/** Nombre à la française avec son unité : 1.5 → « 1,5 m ». Absent → « Non disponible ». */
export function formaterMesure(valeur, unite, decimales = 1) {
  if (valeur === null || valeur === undefined) return T.non_disponible
  return `${formateurNombre(decimales).format(valeur)} ${unite}`
}

/** « 2026-12-04T14:00 » → « 14 h ». */
export function formaterHeure(heure) {
  return `${Number(heure.slice(11, 13))} h`
}

// Codes météo de l'OMM utilisés par Open-Meteo, regroupés par famille.
const FAMILLES_METEO = [
  [[0], 'degage'],
  [[1], 'plutot_degage'],
  [[2], 'nuageux'],
  [[3], 'couvert'],
  [[45, 48], 'brouillard'],
  [[51, 53, 55, 56, 57], 'bruine'],
  [[61, 63, 65, 66, 67], 'pluie'],
  [[71, 73, 75, 77], 'neige'],
  [[80, 81, 82], 'averses'],
  [[85, 86], 'averses_neige'],
  [[95, 96, 99], 'orage'],
]

const CODES_METEO = new Map(
  FAMILLES_METEO.flatMap(([codes, cle]) => codes.map((code) => [code, cle])),
)

/** Code météo → texte : 3 → « Couvert ». */
export function texteMeteo(code) {
  const cle = CODES_METEO.get(code)
  return cle ? T.meteo_codes[cle] : T.non_disponible
}

/** Sens de la marée d'après l'heure en cours et la suivante : « monte », « descend » ou « etale ». */
export function tendanceMer(heures) {
  const [maintenant, ensuite] = heures
  if (maintenant?.niveau_mer_m == null || ensuite?.niveau_mer_m == null) return null
  const ecart = ensuite.niveau_mer_m - maintenant.niveau_mer_m
  if (Math.abs(ecart) < SEUIL_ETALE_M) return 'etale'
  return ecart > 0 ? 'monte' : 'descend'
}

/** Prochaine pleine ou basse mer dans les heures prévues, ou null. */
export function prochainExtreme(heures) {
  for (let rang = 1; rang < heures.length - 1; rang += 1) {
    const avant = heures[rang - 1].niveau_mer_m
    const ici = heures[rang].niveau_mer_m
    const apres = heures[rang + 1].niveau_mer_m
    if (avant == null || ici == null || apres == null) continue
    if (ici >= avant && ici > apres) return { type: 'haute', heure: heures[rang].heure }
    if (ici <= avant && ici < apres) return { type: 'basse', heure: heures[rang].heure }
  }
  return null
}

/** Spot affiché à l'ouverture : celui de la dernière session s'il est connu, sinon le premier. */
export function spotDeDepart(stockage) {
  const { ville, spot } = lireMemoire(stockage)
  return trouverSpot(ville, spot) ?? SPOTS[0]
}

/** Prépare « Ma session » avec ce spot, en gardant le pseudo et l'activité déjà retenus. */
export function preparerSession(stockage, { ville, spot }) {
  ecrireMemoire(stockage, { ...lireMemoire(stockage), ville, spot })
}

/** 299 → « ONO (299°) ». */
export function formaterDirection(degres) {
  return degres == null ? T.non_disponible : `${pointCardinal(degres)} (${Math.round(degres)}°)`
}

const TEXTES_TENDANCE = { monte: T.mer_monte, descend: T.mer_descend, etale: T.mer_etale }

/** Carte de la marée : sens, prochaine pleine ou basse mer, et rappel que c'est une estimation. */
export function carteMaree(heures) {
  const extreme = prochainExtreme(heures)
  const details = []
  if (extreme) {
    const libelle = extreme.type === 'haute' ? T.pleine_mer : T.basse_mer
    details.push(`${libelle} ${formaterHeure(extreme.heure)}`)
  }
  details.push(T.maree_aide)
  return { titre: T.maree, valeur: TEXTES_TENDANCE[tendanceMer(heures)] ?? T.non_disponible, details }
}

/** Les quatre cartes de la maquette : un titre, une icône, la valeur principale et ses détails. */
export function cartesConditions({ actuel }) {
  return [
    {
      titre: T.hauteur,
      icone: 'conditions',
      valeur: formaterMesure(actuel.houle_m, 'm'),
      details: [`${T.vagues} : ${formaterMesure(actuel.vagues_m, 'm')}`],
    },
    {
      titre: T.periode,
      icone: 'horloge',
      valeur: formaterMesure(actuel.houle_periode_s, 's', 0),
      details: [`${T.houle} : ${formaterDirection(actuel.houle_direction)}`],
    },
    {
      titre: T.vent,
      icone: 'vent',
      valeur: formaterMesure(actuel.vent_noeuds, 'nœuds', 0),
      details: [
        `${T.rafales} : ${formaterMesure(actuel.rafales_noeuds, 'nœuds', 0)}`,
        `${T.direction} : ${formaterDirection(actuel.vent_direction)}`,
      ],
    },
    {
      titre: T.eau,
      icone: 'thermometre',
      valeur: formaterMesure(actuel.eau_c, '°C'),
      details: [`${T.air} : ${formaterMesure(actuel.air_c, '°C')}`, texteMeteo(actuel.code_meteo)],
    },
  ]
}
