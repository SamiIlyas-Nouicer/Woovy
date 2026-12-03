// Règles de saisie communes aux composants de formulaire.

/** Coche le code s'il est absent de la liste, le décoche sinon. */
export function basculerChoix(liste, code) {
  return liste.includes(code) ? liste.filter((present) => present !== code) : [...liste, code]
}

/**
 * Compteur de fréquentation après un appui sur « − » ou « + » (pas de -1 ou 1),
 * ramené entre 0 et le maximum. Une saisie illisible repart de 0.
 */
export function ajusterCompteur(valeur, pas, maximum) {
  const nombre = Number(valeur)
  const depart = Number.isInteger(nombre) ? nombre : 0
  return Math.min(maximum, Math.max(0, depart + pas))
}
