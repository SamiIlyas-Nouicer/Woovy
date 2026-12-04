// Tri intelligent des avis clients de « Mon matériel » (défi Decathlon, niveau 4).
// Les avis sont des avis de démonstration (avis-demo.json), signalés comme tels à
// l'écran. Le tri lit le texte des avis et les caractéristiques du produit, jamais
// son nom : un produit ajouté au catalogue avec ses avis est trié sans toucher au code.
import avisDemo from './avis-demo.json' with { type: 'json' }

export const TRIS = ['niveau', 'recents', 'notes_basses']

// Mots qui signalent chaque thème (comparés au texte en minuscules).
export const THEMES = {
  taille: ['taille', 'pointure', 'serr'],
  confort: ['confort', 'douces', 'doux', 'au chaud'],
  facilite: ['facile', 'simple', 'prise en main', 'prendre en main', 'débute', 'premier', 'première'],
  durabilite: ['solide', 'tient', 'tiennent', 'résist', 'bouloch', 'corrosion', 'détend'],
  prix: ['prix', 'cher'],
  mer: ['surf', 'spot', 'plage', 'sable', 'salin', 'océan', 'côti'],
}

// Ce qu'un débutant cherche d'abord dans un avis.
const THEMES_DU_DEBUTANT = ['facilite', 'taille', 'confort']
const POINTS_THEME = 2
const POINTS_AUTEUR = 2
const MAX_TECHNIQUE = 3
const JOURS_RECENT = 45
const MIN_RECURRENT = 2
const LONGUEUR_RACINE = 5
// Le niveau visé par le produit n'est pas un détail technique.
const LIBELLE_NIVEAU = 'niveau de pratique'
const SEPARATEURS = /[^a-zà-ÿœ]+/
const JOUR_MS = 86_400_000

const AVIS_PAR_PRODUIT = avisDemo.reduce((parProduit, avis) => {
  parProduit.set(avis.produit_id, [...(parProduit.get(avis.produit_id) ?? []), avis])
  return parProduit
}, new Map())

const ENTREES_THEMES = Object.entries(THEMES)

/** Avis de démonstration d'un produit (liste vide s'il n'en a pas). */
export const avisDe = (produitId) => AVIS_PAR_PRODUIT.get(produitId) ?? []

/** Racines (cinq premières lettres) des mots assez longs d'un texte. */
function racines(texte) {
  const ensemble = new Set()
  for (const mot of texte.toLowerCase().split(SEPARATEURS)) {
    if (mot.length >= LONGUEUR_RACINE) ensemble.add(mot.slice(0, LONGUEUR_RACINE))
  }
  return ensemble
}

/** Racines des termes techniques du produit, tirées des valeurs de ses caractéristiques. */
export function termesTechniques(produit) {
  const ensemble = new Set()
  for (const caracteristique of produit.caracteristiques) {
    if (caracteristique.libelle === LIBELLE_NIVEAU) continue
    for (const valeur of caracteristique.valeurs) {
      for (const mot of valeur.toLowerCase().split(SEPARATEURS)) {
        if (mot.length >= LONGUEUR_RACINE) ensemble.add(mot.slice(0, LONGUEUR_RACINE))
      }
    }
  }
  return ensemble
}

/** Thèmes abordés par un texte, dans l'ordre de THEMES. */
export function themesDe(texte) {
  const minuscules = texte.toLowerCase()
  const trouves = []
  for (const [theme, mots] of ENTREES_THEMES) {
    if (mots.some((mot) => minuscules.includes(mot))) trouves.push(theme)
  }
  return trouves
}

const enJours = (date) => Date.parse(date) / JOUR_MS

/** Raisons et score pour remonter un avis selon le niveau choisi. */
function evaluerAvis(avis, jours, niveau, contexte) {
  const themes = themesDe(avis.texte)
  const raisons = []
  let score = 0
  if (niveau === 'debutant') {
    for (const theme of THEMES_DU_DEBUTANT) {
      if (themes.includes(theme)) {
        raisons.push(theme)
        score += POINTS_THEME
      }
    }
  } else {
    let techniques = 0
    for (const racine of racines(avis.texte)) {
      if (contexte.techniques.has(racine)) techniques += 1
    }
    if (techniques > 0) {
      raisons.push('technique')
      score += Math.min(techniques, MAX_TECHNIQUE)
    }
    if (themes.includes('durabilite')) {
      raisons.push('durabilite')
      score += 1
    }
  }
  if (avis.auteur_niveau === niveau) {
    raisons.push('auteur')
    score += POINTS_AUTEUR
  }
  if (themes.includes('mer')) {
    raisons.push('mer')
    score += 1
  }
  if (jours >= contexte.seuilRecent) {
    raisons.push('recent')
    score += 1
  }
  return { avis, raisons, score }
}

const plusRecent = (a, b) => (a.date !== b.date ? (a.date < b.date ? 1 : -1) : a.id.localeCompare(b.id))
const COMPARAISONS = {
  recents: plusRecent,
  notes_basses: (a, b) => a.note - b.note || plusRecent(a, b),
}

/**
 * Avis triés : [{ avis, raisons }].
 * - « niveau » : les avis les plus utiles au niveau choisi d'abord, avec les codes
 *   des raisons (thème, technique, auteur, mer, recent) ;
 * - « recents » et « notes_basses » : tri simple, sans raisons.
 * Sans niveau, « niveau » revient au tri par date.
 */
export function trierAvis(avis, produit, { tri, niveau }) {
  if (tri !== 'niveau' || !niveau) {
    return avis.toSorted(COMPARAISONS[tri] ?? plusRecent).map((un) => ({ avis: un, raisons: [] }))
  }
  const joursParAvis = avis.map((un) => enJours(un.date))
  let maxJours = -Infinity
  for (const j of joursParAvis) {
    if (j > maxJours) maxJours = j
  }
  const contexte = {
    techniques: niveau === 'debutant' ? null : termesTechniques(produit),
    seuilRecent: maxJours - JOURS_RECENT,
  }
  return avis
    .map((un, i) => evaluerAvis(un, joursParAvis[i], niveau, contexte))
    .sort((a, b) => b.score - a.score || plusRecent(a.avis, b.avis))
    .map(({ avis: un, raisons }) => ({ avis: un, raisons }))
}

/** Thèmes cités par au moins deux avis : [{ theme, nombre }], du plus cité au moins cité. */
export function themesRecurrents(avis) {
  const comptes = new Map()
  for (const un of avis) {
    for (const theme of themesDe(un.texte)) comptes.set(theme, (comptes.get(theme) ?? 0) + 1)
  }
  const resultats = []
  for (const [theme] of ENTREES_THEMES) {
    const nombre = comptes.get(theme) ?? 0
    if (nombre >= MIN_RECURRENT) resultats.push({ theme, nombre })
  }
  return resultats.sort((a, b) => b.nombre - a.nombre)
}
