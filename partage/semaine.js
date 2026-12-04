// Semaines du lundi au dimanche, partagées par l'API et l'Espace Surfrider.

const CACHE_LUNDIS = new Map()
const LIMITE_CACHE = 400

/** « 2026-12-03 » (un jeudi) → « 2026-11-30 », le lundi de sa semaine. */
export function lundiDe(date) {
  const connu = CACHE_LUNDIS.get(date)
  if (connu !== undefined) return connu
  const jour = new Date(`${date}T00:00:00Z`)
  jour.setUTCDate(jour.getUTCDate() - ((jour.getUTCDay() + 6) % 7))
  const lundi = jour.toISOString().slice(0, 10)
  if (CACHE_LUNDIS.size >= LIMITE_CACHE) CACHE_LUNDIS.clear()
  CACHE_LUNDIS.set(date, lundi)
  return lundi
}

/** Date décalée d'un nombre de jours : (« 2026-12-03 », -7) → « 2026-11-26 ». */
export function decalerJours(date, jours) {
  const jour = new Date(`${date}T00:00:00Z`)
  jour.setUTCDate(jour.getUTCDate() + jours)
  return jour.toISOString().slice(0, 10)
}
