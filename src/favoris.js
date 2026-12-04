// Spots favoris, retenus dans le téléphone, et spot le plus proche d'une position.
import { useCallback, useEffect, useState } from 'react'

const CLE = 'woovy.favoris'
const EVENEMENT = 'woovy:favoris'

export const cleSpot = ({ ville, spot }) => `${ville}|${spot}`

/** Clés des spots favoris ; liste vide si rien n'est retenu ou si le contenu est illisible. */
export function lireFavoris(stockage) {
  try {
    const liste = JSON.parse(stockage.getItem(CLE))
    return Array.isArray(liste) ? liste : []
  } catch {
    return []
  }
}

/** Ajoute ou retire un spot des favoris, et prévient les écrans ouverts. */
export function basculerFavori(stockage, spot) {
  const cle = cleSpot(spot)
  const avant = lireFavoris(stockage)
  const apres = avant.includes(cle) ? avant.filter((connue) => connue !== cle) : [...avant, cle]
  stockage.setItem(CLE, JSON.stringify(apres))
  globalThis.dispatchEvent(new CustomEvent(EVENEMENT, { detail: apres }))
  return apres
}

/** Les spots favoris d'abord, les autres ensuite, chaque groupe dans l'ordre d'origine. */
export function favorisEnTete(spots, favoris) {
  const cles = new Set(favoris)
  return [...spots.filter((spot) => cles.has(cleSpot(spot))), ...spots.filter((spot) => !cles.has(cleSpot(spot)))]
}

/** Spot le plus proche d'une position (distance à plat, suffisante pour comparer des spots). */
export function spotLePlusProche(spots, { latitude, longitude }) {
  const echelle = Math.cos((latitude * Math.PI) / 180)
  let proche = spots[0]
  let minimum = Infinity
  for (const spot of spots) {
    const distance = (spot.latitude - latitude) ** 2 + ((spot.longitude - longitude) * echelle) ** 2
    if (distance < minimum) {
      minimum = distance
      proche = spot
    }
  }
  return proche
}

/** Favoris partagés entre la puce de l'en-tête et l'écran Conditions. */
export function useFavoris() {
  const [favoris, setFavoris] = useState(() => lireFavoris(globalThis.localStorage))
  useEffect(() => {
    const recevoir = (evenement) => setFavoris(evenement.detail)
    globalThis.addEventListener(EVENEMENT, recevoir)
    return () => globalThis.removeEventListener(EVENEMENT, recevoir)
  }, [])
  const basculer = useCallback((spot) => basculerFavori(globalThis.localStorage, spot), [])
  return [favoris, basculer]
}
