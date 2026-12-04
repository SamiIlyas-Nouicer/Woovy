// Confort de lecture de « Mon matériel » (défi Decathlon, niveau 3) : lecture épurée,
// taille du texte et résumé lu à voix haute. Tout est construit à partir des données.
import { formaterPrix } from '../../../partage/produits.js'
import { TEXTES, remplir } from '../../textes.js'

const L = TEXTES.materiel.lecture

export const TAILLES_TEXTE = [100, 125, 150]
export const PREFERENCES_PAR_DEFAUT = Object.freeze({ epuree: false, taille: TAILLES_TEXTE[0] })
const CLE = 'woovy-lecture'

// En lecture épurée : le choix, le guide des tailles et quelques points forts.
const SECTIONS_EPUREES = new Set(['choix', 'guide', 'atouts'])
export const ATOUTS_EPURES = 3

/** Réglages retenus sur l'appareil, ou ceux par défaut s'ils sont absents ou abîmés. */
export function lirePreferences(stockage) {
  try {
    const lues = JSON.parse(stockage.getItem(CLE)) ?? {}
    return {
      epuree: lues.epuree === true,
      taille: TAILLES_TEXTE.includes(lues.taille) ? lues.taille : PREFERENCES_PAR_DEFAUT.taille,
    }
  } catch {
    return { ...PREFERENCES_PAR_DEFAUT }
  }
}

/** Retient les réglages ; un stockage plein ou refusé ne bloque pas la page. */
export function ecrirePreferences(stockage, preferences) {
  try {
    stockage.setItem(CLE, JSON.stringify(preferences))
  } catch {
    // Les réglages restent valables pour la visite en cours.
  }
}

/** Taille suivante (sens 1) ou précédente (sens -1), sans sortir des bornes. */
export function changerTaille(taille, sens) {
  const rang = Math.max(0, TAILLES_TEXTE.indexOf(taille)) + sens
  return TAILLES_TEXTE[Math.min(Math.max(rang, 0), TAILLES_TEXTE.length - 1)]
}

/** Sections à afficher selon le mode de lecture. */
export const sectionsAffichees = (sections, epuree) =>
  epuree ? sections.filter((section) => SECTIONS_EPUREES.has(section)) : sections

/** Résumé du produit à lire à voix haute, pour la couleur et la taille choisies, suivi du conseil reçu. */
export function resumeVocal(produit, choix, conseil = null) {
  const taille = produit.variantes[choix.variante].tailles.find((candidate) => candidate.taille === choix.taille)
  const atouts = produit.atouts.slice(0, ATOUTS_EPURES).map(({ titre, texte }) => `${titre} : ${texte.replace(/\.$/, '')}`)
  const morceaux = [
    // Le résumé écrit pour la voix, quand la fiche en fournit un, passe en premier.
    produit.resume_audio ?? null,
    remplir(L.resume_nom, produit),
    remplir(L.resume_prix, { prix: formaterPrix(taille.prix), taille: taille.taille }),
    remplir(L.resume_note, { note: produit.note.moyenne, avis: produit.note.nombre }),
    atouts.length > 0 ? remplir(L.resume_atouts, { atouts: atouts.join('. ') }) : null,
    produit.usage_surf ? remplir(L.resume_surf, { surf: produit.usage_surf }) : null,
    conseil ? remplir(L.resume_conseil, { texte: conseil }) : null,
  ]
  return morceaux.filter(Boolean).join(' ')
}
