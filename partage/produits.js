// Catalogue de « Mon matériel » et choix du gabarit de la page produit.
// Le gabarit et ses sections se déduisent des données, jamais du nom du produit.
import catalogue from './produits.json' with { type: 'json' }
import { accessoiresDe } from './accessoires.js'
import { avisDe } from './avis.js'
import { guideTailles } from './guide-tailles.js'
import { aDesDonneesSecondeVie } from './seconde-vie.js'

export const CATALOGUE = catalogue

const SEUIL_FICHE_TECHNIQUE = 4
const PRODUITS_PAR_ID = new Map(CATALOGUE.map((produit) => [produit.id, produit]))

export function trouverProduit(id) {
  return PRODUITS_PAR_ID.get(id) ?? null
}

export { taillesDe } from './variantes.js'

const SPORT_DE_GLISSE = 'surf'

/** Vitrine en deux groupes, d'après les sports de la fiche : ce qui sert à surfer, puis le reste. */
export function groupesVitrine(produits) {
  const pourSurfer = produits.filter((produit) => produit.sports.includes(SPORT_DE_GLISSE))
  const pourLeSpot = produits.filter((produit) => !produit.sports.includes(SPORT_DE_GLISSE))
  return [
    { cle: 'pour_surfer', produits: pourSurfer },
    { cle: 'pour_spot', produits: pourLeSpot },
  ].filter((groupe) => groupe.produits.length > 0)
}

const PLAGE_EAU = /eaux? de (\d+) à (\d+) °C/

/** Températures d'eau couvertes, lues dans les points forts (« pour des eaux de 11 à 15 °C ») ; null sinon. */
export function plageEau(produit) {
  for (const { texte } of produit.atouts) {
    const trouve = PLAGE_EAU.exec(texte)
    if (trouve) return { min: Number(trouve[1]), max: Number(trouve[2]) }
  }
  return null
}

const aUneTaille = (produit, test) => produit.variantes.some((variante) => variante.tailles.some(test))

/** Vrai si le produit se vend par lot (plusieurs pièces par article). */
export function estVenduParLot(produit) {
  return aUneTaille(produit, (taille) => taille.quantite_lot > 1)
}

/**
 * Gabarit de la page :
 * - « technique » : beaucoup de composants décrits ou une notice ;
 * - « lot » : article vendu par plusieurs ;
 * - « simple » : le reste.
 */
export function gabaritDe(produit) {
  if (produit.details.length >= SEUIL_FICHE_TECHNIQUE || produit.entretien.notice) return 'technique'
  return estVenduParLot(produit) ? 'lot' : 'simple'
}

// Ordre des sections de chaque gabarit : le discours change avec le produit.
const SECTIONS = {
  technique: [
    'choix',
    'guide',
    'composants',
    'caracteristiques',
    'atouts',
    'avis',
    'magasins',
    'accessoires',
    'entretien',
    'seconde_vie',
    'tests',
  ],
  lot: ['choix', 'guide', 'atouts', 'avis', 'accessoires', 'caracteristiques', 'entretien', 'seconde_vie', 'impact', 'tests'],
  simple: ['choix', 'guide', 'atouts', 'avis', 'accessoires', 'caracteristiques', 'entretien', 'seconde_vie', 'tests'],
}

const A_DES_DONNEES = {
  choix: () => true,
  guide: (produit) => guideTailles(produit) !== null,
  accessoires: (produit) => accessoiresDe(produit, null).length > 0,
  seconde_vie: aDesDonneesSecondeVie,
  composants: (produit) => produit.details.length > 0,
  caracteristiques: (produit) => produit.caracteristiques.length > 0,
  atouts: (produit) => produit.atouts.length > 0,
  avis: (produit) => avisDe(produit.id).length > 0,
  magasins: (produit) => aUneTaille(produit, (taille) => taille.magasins > 0),
  entretien: (produit) => Boolean(produit.entretien.conseils),
  impact: (produit) => produit.impact_co2_kg !== null,
  tests: (produit) => Boolean(produit.tests),
}

/** Sections à afficher, dans l'ordre du gabarit, sans celles qui n'ont pas de données. */
export function sectionsDe(produit) {
  return SECTIONS[gabaritDe(produit)].filter((section) => A_DES_DONNEES[section](produit))
}

const FORMAT_PRIX = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })

/** 1149.99 → « 1 149,99 € ». */
export const formaterPrix = (montant) => FORMAT_PRIX.format(montant)

/** Remise en pourcentage par rapport au prix précédent, ou null. */
export function remiseDe({ prix, prix_precedent: avant }) {
  if (!avant || avant <= prix) return null
  return Math.round((1 - prix / avant) * 100)
}

/** Première variante disponible (à défaut, la première). */
export function varianteParDefaut(produit) {
  const rang = produit.variantes.findIndex((variante) => variante.disponible)
  return Math.max(rang, 0)
}

/** Première taille disponible de la variante (à défaut, la première). */
export function tailleParDefaut(variante) {
  return (variante.tailles.find((taille) => taille.disponible) ?? variante.tailles[0]).taille
}
