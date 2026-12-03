// Spots proposés dans le formulaire et sur la carte. Coordonnées approximatives.
export const SPOTS = [
  { ville: 'Hossegor', spot: 'La Gravière', latitude: 43.672, longitude: -1.444 },
  { ville: 'Hossegor', spot: 'La Nord', latitude: 43.678, longitude: -1.446 },
  { ville: 'Capbreton', spot: 'Le Santocha', latitude: 43.65, longitude: -1.447 },
  { ville: 'Seignosse', spot: 'Les Estagnots', latitude: 43.69, longitude: -1.441 },
  { ville: 'Anglet', spot: 'Les Cavaliers', latitude: 43.526, longitude: -1.53 },
  { ville: 'Biarritz', spot: 'Côte des Basques', latitude: 43.478, longitude: -1.567 },
  { ville: 'Biarritz', spot: 'Grande Plage', latitude: 43.486, longitude: -1.558 },
  { ville: 'Guéthary', spot: 'Parlementia', latitude: 43.427, longitude: -1.612 },
  { ville: 'Saint-Jean-de-Luz', spot: 'Lafitenia', latitude: 43.41, longitude: -1.63 },
  { ville: 'Hendaye', spot: 'Grande Plage', latitude: 43.376, longitude: -1.777 },
  { ville: 'Biscarrosse', spot: 'Plage Centrale', latitude: 44.446, longitude: -1.256 },
  { ville: 'Lacanau', spot: 'Plage Centrale', latitude: 45.002, longitude: -1.203 },
  { ville: "Les Sables-d'Olonne", spot: 'Tanchet', latitude: 46.483, longitude: -1.763 },
  { ville: 'Plomeur', spot: 'La Torche', latitude: 47.838, longitude: -4.353 },
  { ville: 'Crozon', spot: 'La Palue', latitude: 48.203, longitude: -4.553 },
  { ville: 'Siouville-Hague', spot: 'Plage de Siouville', latitude: 49.563, longitude: -1.845 },
  { ville: 'Étretat', spot: "Plage d'Étretat", latitude: 49.708, longitude: 0.2 },
  { ville: 'Wissant', spot: 'Plage de Wissant', latitude: 50.886, longitude: 1.66 },
  { ville: 'Marseille', spot: 'Le Prado', latitude: 43.257, longitude: 5.374 },
]

const normaliser = (texte) =>
  String(texte ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[̀-ͯ]/g, '')

/** Villes connues, sans doublon, dans l'ordre de la liste. */
export function villesConnues() {
  return [...new Set(SPOTS.map(({ ville }) => ville))]
}

/**
 * Noms des spots d'une ville, sans doublon (tous les spots si la ville est
 * inconnue ou vide : « Grande Plage » existe dans plusieurs villes).
 */
export function spotsDe(ville) {
  const cherchee = normaliser(ville)
  const trouves = SPOTS.filter((spot) => normaliser(spot.ville) === cherchee)
  return [...new Set((trouves.length > 0 ? trouves : SPOTS).map(({ spot }) => spot))]
}

/** Spot connu correspondant à la saisie, sans tenir compte de la casse ni des accents. */
export function trouverSpot(ville, spot) {
  const villeCherchee = normaliser(ville)
  const spotCherche = normaliser(spot)
  return (
    SPOTS.find(
      (connu) => normaliser(connu.ville) === villeCherchee && normaliser(connu.spot) === spotCherche,
    ) ?? null
  )
}
