import { useEffect, useState } from 'react'

// Les quatre onglets, dans l'ordre de la barre, puis les pages annexes.
export const ONGLETS = ['conditions', 'session', 'carnet', 'surfrider']
export const ECRANS = [...ONGLETS, 'eau', 'materiel', 'legerete', 'aide']
// Écrans où l'en-tête montre la puce du spot choisi.
export const ECRANS_AVEC_SPOT = ['conditions', 'session', 'carnet', 'eau']
// Ouvre « Ma session » directement sur la carte « Qualité de l'eau ».
export const HASH_SIGNALER = '#/session?eau'

/** Vrai quand l'adresse demande d'aller droit à la qualité de l'eau. */
export const viseQualiteEau = (hash) => String(hash ?? '').endsWith('?eau')
export const ECRAN_PAR_DEFAUT = 'session'

/** « #/carnet » → « carnet », sans tenir compte d'un suffixe « ?… ». Un hash inconnu ramène à l'écran par défaut. */
export function ecranDepuisHash(hash) {
  const [nom] = String(hash ?? '')
    .replace(/^#\/?/, '')
    .split('?')
  return ECRANS.includes(nom) ? nom : ECRAN_PAR_DEFAUT
}

export function hashDe(ecran) {
  return `#/${ecran}`
}

/** Écran courant, tenu à jour quand l'adresse change. */
export function useEcran() {
  const [ecran, setEcran] = useState(() => ecranDepuisHash(globalThis.location.hash))

  useEffect(() => {
    const suivre = () => setEcran(ecranDepuisHash(globalThis.location.hash))
    globalThis.addEventListener('hashchange', suivre)
    return () => globalThis.removeEventListener('hashchange', suivre)
  }, [])

  return ecran
}
