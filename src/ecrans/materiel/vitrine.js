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
    famille: produit.famille,
    nature: produit.nature,
    logo: produit.logo_marque,
    demonstration: produit.demonstration === true,
  }
}

/** Produit demandé par l'adresse (« #/materiel?produit=… ») s'il existe, sinon le premier de la vitrine. */
export function produitDeDepart(hash, groupes, trouver) {
  const demande = new URLSearchParams(String(hash).split('?')[1]).get('produit')
  return trouver(demande)?.id ?? groupes[0].produits[0].id
}

/** Photos de la fiche : celle de la couleur choisie d'abord, puis les autres photos du produit, sans doublon. */
export function imagesDe(produit, rangVariante) {
  return [...new Set([produit.variantes[rangVariante].image, ...produit.images])].filter(Boolean)
}
