// Moteur de règles du conseil « Débutant / Expert » de Mon matériel.
// C'est le repli de POST /api/conseil quand l'API Claude ne répond pas
// (docs/api.md). Chaque règle lit les données du produit, jamais son nom :
// un produit ajouté au catalogue reçoit son conseil sans toucher au code.
import { taillesDe } from './produits.js'

export const NIVEAUX = ['debutant', 'expert']

/** Vrai pour « debutant » ou « expert ». */
export const estNiveau = (niveau) => NIVEAUX.includes(niveau)

const MAX_ATOUTS = 3
const POUR_DEBUTER = /débutant|tous niveaux/i
const POUR_CONFIRMES = /confirmé|expert|compétition/i
const MILIEU_SALIN = /salin|\bsel\b|marin/i

const valeursDe = (produit, libelle) =>
  produit.caracteristiques.find((caracteristique) => caracteristique.libelle === libelle)?.valeurs ?? []

const finirPhrase = (texte) => (/[.!?…]$/.test(texte) ? texte : `${texte}.`)
const minusculeInitiale = (texte) => texte.charAt(0).toLowerCase() + texte.slice(1)

/** Phrases d'un texte du catalogue, coupées aux sauts de ligne et aux points. */
const phrasesDe = (texte) =>
  (texte ?? '')
    .split(/\n|(?<=[.!?])\s+/)
    .map((phrase) => phrase.trim())
    .filter(Boolean)

// Chaque règle renvoie une phrase, ou null quand le produit n'a pas la donnée.

function regleUsage(produit) {
  return produit.usage_surf ? finirPhrase(produit.usage_surf) : null
}

function regleNiveau(produit) {
  const valeurs = valeursDe(produit, 'niveau de pratique')
  if (valeurs.some((valeur) => POUR_DEBUTER.test(valeur))) {
    return 'Ce produit convient pour débuter : pas besoin d’expérience pour t’en servir.'
  }
  if (valeurs.some((valeur) => POUR_CONFIRMES.test(valeur))) {
    return 'Ce produit vise plutôt des pratiquants confirmés : commence par des sorties courtes pour le prendre en main.'
  }
  return null
}

function regleRestriction(produit) {
  return produit.entretien.restriction ? `À respecter : ${finirPhrase(produit.entretien.restriction)}` : null
}

function regleNotice(produit) {
  return produit.entretien.notice ? 'Lis la notice avant la première utilisation.' : null
}

function regleEntretien(produit) {
  const [premiere] = phrasesDe(produit.entretien.conseils)
  return premiere ? `Entretien : ${finirPhrase(premiere)}` : null
}

function regleAtouts(produit) {
  const titres = produit.atouts.slice(0, MAX_ATOUTS).map((atout) => atout.titre)
  return titres.length > 0 ? `Ses points forts : ${titres.join(', ')}.` : null
}

/** Conseil contre le sel : celui du catalogue s'il en parle, sinon un conseil général. */
function regleSel(produit) {
  const { conseils, stockage } = produit.entretien
  const phrase = [...phrasesDe(stockage), ...phrasesDe(conseils)].find((texte) => MILIEU_SALIN.test(texte))
  return phrase
    ? `Près de la mer : ${minusculeInitiale(finirPhrase(phrase))}`
    : 'Près de la mer : rince ton matériel à l’eau douce après chaque session, le sel et le sable l’usent plus vite.'
}

function regleLot(produit) {
  const pieces = Math.max(...taillesDe(produit).map((taille) => taille.quantite_lot))
  return pieces > 1 ? `Vendu par lot de ${pieces} : alterne les pièces pour qu’elles s’usent au même rythme.` : null
}

function regleGarantie(produit) {
  const garantie = produit.garantie
  if (!garantie) return null
  if (garantie.detail) return finirPhrase(garantie.detail)
  return garantie.annees ? `Garantie : ${garantie.annees} an${garantie.annees > 1 ? 's' : ''}.` : null
}

const REGLES = {
  debutant: [regleUsage, regleNiveau, regleRestriction, regleNotice, regleEntretien],
  expert: [regleAtouts, regleSel, regleLot, regleGarantie],
}

/**
 * Conseil du moteur de règles pour un produit du catalogue et un niveau.
 * @param {object} produit produit de partage/produits.json
 * @param {'debutant' | 'expert'} niveau
 */
export function conseilParRegles(produit, niveau) {
  if (!estNiveau(niveau)) throw new Error(`Niveau inconnu : ${niveau}`)
  // Une fiche qui fournit déjà son texte par niveau (texte_debutant, texte_expert) est citée telle quelle.
  const fourni = produit[`texte_${niveau}`]
  if (fourni) return fourni
  return REGLES[niveau]
    .map((regle) => regle(produit))
    .filter(Boolean)
    .join(' ')
}
