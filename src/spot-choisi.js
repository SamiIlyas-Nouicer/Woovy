import { useCallback, useEffect, useState } from 'react'
import { preparerSession, spotDeDepart } from './ecrans/conditions/calculs.js'

const EVENEMENT = 'woovy:spot'

/** Prévient quand le spot de l'en-tête change. Renvoie la fonction qui arrête l'écoute. */
export function ecouterSpot(suivre) {
  const recevoir = (evenement) => suivre(evenement.detail)
  globalThis.addEventListener(EVENEMENT, recevoir)
  return () => globalThis.removeEventListener(EVENEMENT, recevoir)
}

/** Retient le spot dans le téléphone et prévient les écrans ouverts. */
export function choisirSpot(stockage, spot) {
  preparerSession(stockage, spot)
  globalThis.dispatchEvent(new CustomEvent(EVENEMENT, { detail: spot }))
}

/** Spot choisi dans l'en-tête, partagé par Conditions, Ma session et Mon carnet. */
export function useSpotChoisi() {
  const [spot, setSpot] = useState(() => spotDeDepart(globalThis.localStorage))
  useEffect(() => ecouterSpot(setSpot), [])
  const choisir = useCallback((nouveau) => choisirSpot(globalThis.localStorage, nouveau), [])
  return [spot, choisir]
}
