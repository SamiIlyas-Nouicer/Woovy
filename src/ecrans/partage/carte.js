// Carte de session à partager (docs/brandak.md) : la carte « Je participe à… »
// du pack Brandak, détournée. Dessinée en canvas 1080 × 1350, sans pseudo.
import { TEXTES, remplir } from '../../textes.js'
import { libelleJour } from '../surfrider/calculs.js'

const P = TEXTES.partage

export const LARGEUR = 1080
export const HAUTEUR = 1350
export const NOM_FICHIER = 'session-woovy.png'

const MARGE = 92
const POLICE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif'
const police = (taille) => `bold ${taille}px ${POLICE}`

/** 90 → « 1h30 » ; 60 → « 1h » ; 45 → « 45 min ». */
export function dureeCarte(minutes) {
  const heures = Math.floor(minutes / 60)
  const reste = minutes % 60
  if (heures === 0) return `${reste} min`
  return reste === 0 ? `${heures}h` : `${heures}h${String(reste).padStart(2, '0')}`
}

/** Textes de la carte pour une session : le spot, la durée et la date. Jamais le pseudo. */
export function contenuCarte({ spot, duree_minutes: minutes, date_session: date }) {
  return {
    nom: TEXTES.appli.nom,
    annonce: P.annonce,
    spot,
    pastilles: [remplir(P.duree, { duree: dureeCarte(minutes) }), libelleJour(date)],
    signature: P.signature,
  }
}

/** Coupe un texte en lignes qui tiennent dans la largeur, mot par mot. */
export function couperEnLignes(texte, mesurer, largeurMax) {
  const lignes = []
  for (const mot of texte.split(/\s+/)) {
    const essai = `${lignes.at(-1)} ${mot}`
    if (lignes.length > 0 && mesurer(essai) <= largeurMax) lignes[lignes.length - 1] = essai
    else lignes.push(mot)
  }
  return lignes
}

/** Couleurs de la carte, lues dans les variables CSS du thème (pack Brandak). */
export function couleursTheme(style) {
  const lire = (nom) => style.getPropertyValue(nom).trim()
  return {
    fond: lire('--couleur-primaire'),
    spot: lire('--couleur-accent'),
    vague: lire('--couleur-secondaire'),
    texte: lire('--couleur-texte'),
    clair: lire('--couleur-blanc'),
  }
}

function dessinerPastilles(ctx, pastilles, haut, couleurs) {
  const hauteur = 100
  let gauche = MARGE
  ctx.font = police(46)
  for (const texte of pastilles) {
    const largeur = ctx.measureText(texte).width + 80
    ctx.fillStyle = couleurs.clair
    ctx.beginPath()
    ctx.roundRect(gauche, haut, largeur, hauteur, hauteur / 2)
    ctx.fill()
    ctx.fillStyle = couleurs.texte
    ctx.fillText(texte, gauche + 40, haut + 66)
    gauche += largeur + 24
  }
}

/** Dessine la carte sur un contexte 2D de 1080 × 1350. `logo` peut manquer. */
export function dessinerCarte(ctx, contenu, couleurs, logo) {
  ctx.fillStyle = couleurs.fond
  ctx.fillRect(0, 0, LARGEUR, HAUTEUR)

  // La vague du pack, en bleu clair adouci.
  ctx.globalAlpha = 0.35
  ctx.fillStyle = couleurs.vague
  ctx.beginPath()
  ctx.ellipse(900, 1060, 320, 130, 0, 0, 2 * Math.PI)
  ctx.fill()
  ctx.globalAlpha = 1

  if (logo) ctx.drawImage(logo, 96, 96, 100, 100)
  ctx.fillStyle = couleurs.clair
  ctx.font = police(56)
  ctx.fillText(contenu.nom, 226, 165)
  ctx.font = police(68)
  ctx.fillText(contenu.annonce, MARGE, 410)

  // Le spot en grand, en jaune ; un nom long passe sur plusieurs lignes, en plus petit.
  ctx.font = police(140)
  const largeurUtile = LARGEUR - 2 * MARGE
  let lignes = couperEnLignes(contenu.spot, (texte) => ctx.measureText(texte).width, largeurUtile)
  let interligne = 135
  if (lignes.length > 2) {
    ctx.font = police(100)
    interligne = 100
    lignes = couperEnLignes(contenu.spot, (texte) => ctx.measureText(texte).width, largeurUtile)
  }
  ctx.fillStyle = couleurs.spot
  lignes.forEach((ligne, rang) => ctx.fillText(ligne, MARGE, 545 + rang * interligne, largeurUtile))

  dessinerPastilles(ctx, contenu.pastilles, 545 + (lignes.length - 1) * interligne + 90, couleurs)

  ctx.fillStyle = couleurs.clair
  ctx.font = police(40)
  ctx.fillText(contenu.signature, MARGE, 1200)
}

/** Logo prêt à être dessiné, ou null s'il ne se charge pas : la carte se fait sans lui. */
export function chargerLogo(adresse) {
  return new Promise((resoudre) => {
    const image = new Image()
    image.onload = () => resoudre(image)
    image.onerror = () => resoudre(null)
    image.src = adresse
  })
}

/** Image PNG de la carte d'une session. */
export function creerCarte(session, { document, logo }) {
  const toile = document.createElement('canvas')
  toile.width = LARGEUR
  toile.height = HAUTEUR
  const couleurs = couleursTheme(getComputedStyle(document.documentElement))
  dessinerCarte(toile.getContext('2d'), contenuCarte(session), couleurs, logo)
  return new Promise((resoudre, rejeter) => {
    toile.toBlob((blob) => (blob ? resoudre(blob) : rejeter(new Error('Carte impossible à créer'))), 'image/png')
  })
}

/**
 * Partage l'image avec le menu du téléphone si possible, sinon la télécharge.
 * @returns {Promise<'partage' | 'annule' | 'telechargement'>}
 */
export async function partagerCarte(blob, navigateur, document) {
  const donnees = { files: [new File([blob], NOM_FICHIER, { type: 'image/png' })], title: P.titre, text: P.signature }
  if (navigateur.canShare?.(donnees)) {
    try {
      await navigateur.share(donnees)
      return 'partage'
    } catch (erreur) {
      if (erreur.name === 'AbortError') return 'annule'
      // Partage refusé par le navigateur : on télécharge à la place.
    }
  }
  const adresse = URL.createObjectURL(blob)
  const lien = document.createElement('a')
  lien.href = adresse
  lien.download = NOM_FICHIER
  lien.click()
  URL.revokeObjectURL(adresse)
  return 'telechargement'
}
