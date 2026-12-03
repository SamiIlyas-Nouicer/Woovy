// Règles d'une session, utilisées par le formulaire (src/) et par l'API (api/).
// Référence : docs/api.md. Textes : docs/textes.md.

export const ACTIVITES = [
  'surf',
  'kitesurf',
  'bodyboard',
  'paddle',
  'planche_a_voile',
  'nage',
  'autre',
]

export const PRODUITS = [
  'creme_solaire',
  'parfum_deodorant',
  'creme_hydratante',
  'maquillage',
  'essence',
  'cigarette',
  'engrais_pesticides',
  'peintures',
  'autre',
]

export const POLLUTIONS = [
  'dechets',
  'hydrocarbures',
  'mousse',
  'eau_coloree',
  'odeur',
  'algues',
]

export const SYMPTOMES = ['otite', 'gastro', 'irritation_peau', 'irritation_yeux']

// Compteurs de fréquentation et leur valeur maximale.
export const COMPTEURS = {
  baigneurs: 9999,
  pratiquants_nautiques: 9999,
  bateaux_peche: 999,
  bateaux_loisir: 999,
  bateaux_voile: 999,
}

export const MESSAGES = {
  requis: 'Ce champ est obligatoire.',
  pseudo: 'Le pseudo doit compter entre 2 et 30 caractères.',
  texte_long: 'Ce texte est trop long.',
  date: 'Date attendue au format AAAA-MM-JJ.',
  date_future: 'La date ne peut pas être dans le futur.',
  heure: 'Heure attendue au format HH:MM.',
  duree: "L'heure de fin doit être différente de l'heure de début.",
  entier: 'Nombre entier positif attendu.',
  choix: 'Choix non reconnu.',
  coordonnee: 'Coordonnée invalide.',
}

const FUSEAU = 'Europe/Paris'
const MINUTES_PAR_JOUR = 1440
const FORMAT_HEURE = /^([01]\d|2[0-3]):([0-5]\d)$/
const FORMAT_DATE = /^\d{4}-\d{2}-\d{2}$/

function enMinutes(heure) {
  const morceaux = FORMAT_HEURE.exec(heure)
  return morceaux ? Number(morceaux[1]) * 60 + Number(morceaux[2]) : null
}

/**
 * Durée entre deux heures « HH:MM ». Une fin avant le début signifie un passage
 * de minuit. Renvoie null si une heure est invalide.
 */
export function calculerDureeMinutes(heureDebut, heureFin) {
  const debut = enMinutes(heureDebut)
  const fin = enMinutes(heureFin)
  if (debut === null || fin === null) return null
  return (fin - debut + MINUTES_PAR_JOUR) % MINUTES_PAR_JOUR
}

/** 95 → « 01:35 » (format hh:mm de la fiche Surfrider). */
export function formaterDuree(minutes) {
  const heures = String(Math.floor(minutes / 60)).padStart(2, '0')
  const reste = String(minutes % 60).padStart(2, '0')
  return `${heures}:${reste}`
}

const ok = (valeur) => ({ valeur })
const refus = (erreur) => ({ erreur })
const estVide = (valeur) => valeur === undefined || valeur === null || valeur === ''
const enTexte = (valeur) => (typeof valeur === 'string' ? valeur.trim() : '')

function texteObligatoire(champ, longueurMax) {
  return (brut) => {
    const texte = enTexte(brut[champ])
    if (texte === '') return refus(MESSAGES.requis)
    return texte.length > longueurMax ? refus(MESSAGES.texte_long) : ok(texte)
  }
}

function texteFacultatif(champ, longueurMax) {
  return (brut) => {
    const texte = enTexte(brut[champ])
    if (texte === '') return ok(null)
    return texte.length > longueurMax ? refus(MESSAGES.texte_long) : ok(texte)
  }
}

/**
 * Valide un pseudo : 2 à 30 caractères, rendu en minuscules.
 * @returns {{ valeur: string } | { erreur: string }}
 */
export function validerPseudo(brut) {
  const texte = enTexte(brut).toLowerCase()
  if (texte === '') return refus(MESSAGES.requis)
  return texte.length < 2 || texte.length > 30 ? refus(MESSAGES.pseudo) : ok(texte)
}

function coordonnee(champ, borne) {
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok(null)
    const valide = typeof valeur === 'number' && Math.abs(valeur) <= borne
    return valide ? ok(valeur) : refus(MESSAGES.coordonnee)
  }
}

function estUneVraieDate(texte) {
  if (!FORMAT_DATE.test(texte)) return false
  const date = new Date(`${texte}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(texte)
}

/** Date du jour à Paris (AAAA-MM-JJ), quel que soit le fuseau de la machine. */
export function dateDuJourParis(maintenant = new Date()) {
  const format = new Intl.DateTimeFormat('fr-FR', {
    timeZone: FUSEAU,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  const morceaux = Object.fromEntries(
    format.formatToParts(maintenant).map(({ type, value }) => [type, value]),
  )
  return `${morceaux.year}-${morceaux.month}-${morceaux.day}`
}

function dateSession(brut, { maintenant }) {
  const texte = enTexte(brut.date_session)
  if (texte === '') return refus(MESSAGES.requis)
  if (!estUneVraieDate(texte)) return refus(MESSAGES.date)
  return texte > dateDuJourParis(maintenant) ? refus(MESSAGES.date_future) : ok(texte)
}

function heure(champ) {
  return (brut) => {
    const texte = enTexte(brut[champ])
    if (texte === '') return refus(MESSAGES.requis)
    return FORMAT_HEURE.test(texte) ? ok(texte) : refus(MESSAGES.heure)
  }
}

function compteur(champ) {
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok(0)
    const nombre = typeof valeur === 'string' ? Number(valeur) : valeur
    const valide = Number.isInteger(nombre) && nombre >= 0 && nombre <= COMPTEURS[champ]
    return valide ? ok(nombre) : refus(MESSAGES.entier)
  }
}

function choix(champ, permis, parDefaut) {
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok(parDefaut)
    return permis.includes(valeur) ? ok(valeur) : refus(MESSAGES.choix)
  }
}

function listeDeChoix(champ, permis) {
  return (brut) => {
    const valeur = brut[champ]
    if (estVide(valeur)) return ok([])
    const valide = Array.isArray(valeur) && valeur.every((code) => permis.includes(code))
    return valide ? ok([...new Set(valeur)]) : refus(MESSAGES.choix)
  }
}

function produitAutre(brut) {
  const autreCoche = Array.isArray(brut.produits) && brut.produits.includes('autre')
  return autreCoche ? texteObligatoire('produit_autre', 80)(brut) : ok(null)
}

// Une règle par champ, dans l'ordre des colonnes de la base.
const REGLES = {
  pseudo: (brut) => validerPseudo(brut.pseudo),
  ville: texteObligatoire('ville', 80),
  spot: texteObligatoire('spot', 80),
  latitude: coordonnee('latitude', 90),
  longitude: coordonnee('longitude', 180),
  date_session: dateSession,
  heure_debut: heure('heure_debut'),
  heure_fin: heure('heure_fin'),
  activite: choix('activite', ACTIVITES, 'surf'),
  ...Object.fromEntries(Object.keys(COMPTEURS).map((champ) => [champ, compteur(champ)])),
  produits: listeDeChoix('produits', PRODUITS),
  produit_autre: produitAutre,
  pollutions: listeDeChoix('pollutions', POLLUTIONS),
  symptomes: listeDeChoix('symptomes', SYMPTOMES),
  observations: texteFacultatif('observations', 500),
}

/**
 * Valide et nettoie une session saisie.
 * @param {object} brut données du formulaire ou corps de la requête
 * @param {{ maintenant?: Date }} options maintenant : instant de référence pour
 *   refuser une date future (date du jour à Europe/Paris), l'heure courante par défaut
 * @returns {{ valide: boolean, session: object|null, erreurs: Record<string, string> }}
 */
export function validerSession(brut, options = {}) {
  const source = brut !== null && typeof brut === 'object' ? brut : {}
  const session = {}
  const erreurs = {}

  for (const [champ, regle] of Object.entries(REGLES)) {
    const resultat = regle(source, options)
    if (resultat.erreur) erreurs[champ] = resultat.erreur
    else session[champ] = resultat.valeur
  }

  const duree = calculerDureeMinutes(session.heure_debut, session.heure_fin)
  if (duree === 0) erreurs.heure_fin = MESSAGES.duree
  session.duree_minutes = duree

  const valide = Object.keys(erreurs).length === 0
  return { valide, session: valide ? session : null, erreurs }
}
