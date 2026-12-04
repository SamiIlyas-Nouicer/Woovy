// Spots proposés dans le formulaire et sur la carte. Coordonnées approximatives.
// « orientation » : cap approximatif du spot vers le large, en degrés (sert à dire si le vent vient de terre ou de mer).
export const SPOTS = [
  { ville: 'Hossegor', spot: 'La Gravière', latitude: 43.672, longitude: -1.444 , orientation: 280 },
  { ville: 'Hossegor', spot: 'La Nord', latitude: 43.678, longitude: -1.446 , orientation: 280 },
  { ville: 'Capbreton', spot: 'Le Santocha', latitude: 43.65, longitude: -1.447 , orientation: 270 },
  { ville: 'Seignosse', spot: 'Les Estagnots', latitude: 43.69, longitude: -1.441 , orientation: 280 },
  { ville: 'Anglet', spot: 'Les Cavaliers', latitude: 43.526, longitude: -1.53 , orientation: 300 },
  { ville: 'Biarritz', spot: 'Côte des Basques', latitude: 43.478, longitude: -1.567 , orientation: 290 },
  { ville: 'Biarritz', spot: 'Grande Plage', latitude: 43.486, longitude: -1.558 , orientation: 310 },
  { ville: 'Guéthary', spot: 'Parlementia', latitude: 43.427, longitude: -1.612 , orientation: 310 },
  { ville: 'Saint-Jean-de-Luz', spot: 'Lafitenia', latitude: 43.41, longitude: -1.63 , orientation: 320 },
  { ville: 'Hendaye', spot: 'Grande Plage', latitude: 43.376, longitude: -1.777 , orientation: 340 },
  { ville: 'Biscarrosse', spot: 'Plage Centrale', latitude: 44.446, longitude: -1.256 , orientation: 270 },
  { ville: 'Lacanau', spot: 'Plage Centrale', latitude: 45.002, longitude: -1.203 , orientation: 270 },
  { ville: "Les Sables-d'Olonne", spot: 'Tanchet', latitude: 46.483, longitude: -1.763 , orientation: 225 },
  { ville: 'Plomeur', spot: 'La Torche', latitude: 47.838, longitude: -4.353 , orientation: 250 },
  { ville: 'Crozon', spot: 'La Palue', latitude: 48.203, longitude: -4.553 , orientation: 270 },
  { ville: 'Siouville-Hague', spot: 'Plage de Siouville', latitude: 49.563, longitude: -1.845 , orientation: 270 },
  { ville: 'Étretat', spot: "Plage d'Étretat", latitude: 49.708, longitude: 0.2 , orientation: 320 },
  { ville: 'Wissant', spot: 'Plage de Wissant', latitude: 50.886, longitude: 1.66 , orientation: 310 },
  { ville: 'Marseille', spot: 'Le Prado', latitude: 43.257, longitude: 5.374 , orientation: 225 },
]

/** Texte sans casse, sans accents ni espaces autour, pour comparer des saisies. */
export const normaliser = (texte) =>
  String(texte ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replaceAll(/[̀-ͯ]/g, '')

const cleSpot = (ville, spot) => `${normaliser(ville)}|${normaliser(spot)}`

// Index précalculés une seule fois au chargement pour éviter de re-normaliser
// et réallouer les listes de suggestions à chaque frappe du formulaire.
const VILLES_CONNUES = Object.freeze([...new Set(SPOTS.map(({ ville }) => ville))])
const TOUS_LES_SPOTS = Object.freeze(SPOTS.map(({ spot }) => spot))
const SPOTS_PAR_VILLE = new Map()
const INDEX_SPOTS = new Map()

for (const entree of SPOTS) {
  const cleVille = normaliser(entree.ville)
  const liste = SPOTS_PAR_VILLE.get(cleVille) ?? []
  liste.push(entree.spot)
  SPOTS_PAR_VILLE.set(cleVille, liste)
  INDEX_SPOTS.set(cleSpot(entree.ville, entree.spot), entree)
}
for (const [cleVille, liste] of SPOTS_PAR_VILLE) {
  SPOTS_PAR_VILLE.set(cleVille, Object.freeze(liste))
}

/** Villes connues, sans doublon, dans l'ordre de la liste. */
export function villesConnues() {
  return VILLES_CONNUES
}

/** Spots d'une ville (tous les spots si la ville est inconnue ou vide). */
export function spotsDe(ville) {
  return SPOTS_PAR_VILLE.get(normaliser(ville)) ?? TOUS_LES_SPOTS
}

/** Spot connu correspondant à la saisie, sans tenir compte de la casse ni des accents. */
export function trouverSpot(ville, spot) {
  return INDEX_SPOTS.get(cleSpot(ville, spot)) ?? null
}
