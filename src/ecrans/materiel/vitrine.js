// Vitrine de « Mon matériel » : ce que chaque carte montre, tiré des données du produit.
import { formaterPrix, gabaritDe, remiseDe, tailleParDefaut, varianteParDefaut } from '../../../partage/produits.js'

/** Carte d'un produit : photo, prix et remise de la variante et de la taille proposées par défaut. */
export function carteProduit(produit) {
  const variante = produit.variantes[varianteParDefaut(produit)]
  const nomTaille = tailleParDefaut(variante)
  const taille = variante.tailles.find((candidate) => candidate.taille === nomTaille)
  return {
    id: produit.id,
    nom: produit.nom,
    marque: produit.marque,
    image: variante.image,
    prix: formaterPrix(taille.prix),
    remise: remiseDe(taille),
    note: produit.note,
    gabarit: gabaritDe(produit),
  }
}

/** Photos de la fiche : celle de la couleur choisie d'abord, puis les autres photos du produit, sans doublon. */
export function imagesDe(produit, rangVariante) {
  return [...new Set([produit.variantes[rangVariante].image, ...produit.images])]
}
