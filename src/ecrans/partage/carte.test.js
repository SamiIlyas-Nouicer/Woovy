import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  HAUTEUR,
  LARGEUR,
  chargerLogo,
  contenuCarte,
  couleursTheme,
  couperEnLignes,
  creerCarte,
  dessinerCarte,
  dureeCarte,
  partagerCarte,
} from './carte.js'

const SESSION = { pseudo: 'lea_40', ville: 'Biarritz', spot: 'Côte des Basques', duree_minutes: 90, date_session: '2026-12-04' }
const COULEURS = { fond: '#7e64e8', spot: '#fbe265', vague: '#60dcfb', texte: '#1b1b3a', clair: '#ffffff' }

/** Faux contexte 2D : retient les textes écrits avec leur couleur, 10 px par caractère à 100 px de police. */
function fauxContexte() {
  const textes = []
  const ctx = {
    textes,
    font: '',
    fillStyle: '',
    measureText: (texte) => ({ width: (texte.length * Number(/(\d+)px/.exec(ctx.font)[1])) / 2 }),
    fillText: (texte, x, y) => textes.push({ texte, x, y, couleur: ctx.fillStyle, police: ctx.font }),
  }
  for (const methode of ['fillRect', 'beginPath', 'ellipse', 'fill', 'roundRect', 'drawImage']) ctx[methode] = vi.fn()
  return ctx
}

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('contenu de la carte', () => {
  it('écrit la durée comme sur la carte du pack', () => {
    expect(dureeCarte(90)).toBe('1h30')
    expect(dureeCarte(60)).toBe('1h')
    expect(dureeCarte(125)).toBe('2h05')
    expect(dureeCarte(45)).toBe('45 min')
  })

  it('reprend le spot, la durée et la date, jamais le pseudo', () => {
    const contenu = contenuCarte(SESSION)

    expect(contenu).toEqual({
      nom: 'Woovy',
      annonce: 'Je surfe à',
      spot: 'Côte des Basques',
      pastilles: ['1h30 dans l’eau', '04/12'],
      signature: 'Je prends soin de l’eau avec Woovy',
    })
    expect(JSON.stringify(contenu)).not.toContain('lea_40')
  })

  it('coupe un nom long mot par mot', () => {
    const mesurer = (texte) => texte.length
    expect(couperEnLignes('Côte des Basques', mesurer, 10)).toEqual(['Côte des', 'Basques'])
    expect(couperEnLignes('Parlementia', mesurer, 5)).toEqual(['Parlementia'])
  })

  it('lit les couleurs dans les variables du thème', () => {
    const style = { getPropertyValue: (nom) => ` ${nom}-lue ` }
    expect(couleursTheme(style)).toEqual({
      fond: '--couleur-primaire-lue',
      spot: '--couleur-accent-lue',
      vague: '--couleur-secondaire-lue',
      texte: '--couleur-texte-lue',
      clair: '--couleur-blanc-lue',
    })
  })
})

describe('dessinerCarte', () => {
  it('peint le fond violet, le spot en jaune, les pastilles et la signature', () => {
    const ctx = fauxContexte()
    const logo = {}

    dessinerCarte(ctx, contenuCarte(SESSION), COULEURS, logo)

    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, LARGEUR, HAUTEUR)
    expect(ctx.drawImage).toHaveBeenCalledWith(logo, 96, 96, 100, 100)
    expect(ctx.globalAlpha).toBe(1)
    const ecrits = Object.fromEntries(ctx.textes.map(({ texte, couleur }) => [texte, couleur]))
    expect(ecrits).toEqual({
      Woovy: '#ffffff',
      'Je surfe à': '#ffffff',
      'Côte des': '#fbe265',
      Basques: '#fbe265',
      '1h30 dans l’eau': '#1b1b3a',
      '04/12': '#1b1b3a',
      'Je prends soin de l’eau avec Woovy': '#ffffff',
    })
    expect(ctx.roundRect).toHaveBeenCalledTimes(2)
    // Les pastilles passent sous la dernière ligne du spot.
    expect(ctx.roundRect.mock.calls[0][1]).toBe(545 + 135 + 90)
  })

  it('se passe du logo et réduit un nom de spot très long', () => {
    const ctx = fauxContexte()

    dessinerCarte(ctx, contenuCarte({ ...SESSION, spot: 'Plage de Siouville et des Grandes Dunes du Nord' }), COULEURS, null)

    expect(ctx.drawImage).not.toHaveBeenCalled()
    const lignes = ctx.textes.filter(({ couleur }) => couleur === '#fbe265')
    expect(lignes.length).toBeGreaterThan(2)
    expect(lignes[0].police).toContain('100px')
  })
})

describe('chargerLogo', () => {
  it('rend l’image chargée, ou null si elle ne se charge pas', async () => {
    vi.stubGlobal(
      'Image',
      class {
        set src(adresse) {
          queueMicrotask(() => (adresse === 'ok.png' ? this.onload() : this.onerror()))
        }
      },
    )

    expect(await chargerLogo('ok.png')).toBeInstanceOf(Image)
    expect(await chargerLogo('absent.png')).toBeNull()
  })
})

describe('creerCarte', () => {
  function fausseToile(blob) {
    const ctx = fauxContexte()
    const toile = { getContext: () => ctx, toBlob: (rendre) => rendre(blob) }
    return { ctx, toile, document: { createElement: () => toile, documentElement: document.documentElement } }
  }

  it('dessine sur une toile de 1080 × 1350 et rend un PNG', async () => {
    const blob = new Blob(['png'], { type: 'image/png' })
    const { ctx, toile, document: faux } = fausseToile(blob)

    await expect(creerCarte(SESSION, { document: faux, logo: null })).resolves.toBe(blob)

    expect([toile.width, toile.height]).toEqual([1080, 1350])
    expect(ctx.textes.map(({ texte }) => texte)).toContain('Basques')
  })

  it('échoue si le navigateur ne rend pas d’image', async () => {
    const { document: faux } = fausseToile(null)

    await expect(creerCarte(SESSION, { document: faux, logo: null })).rejects.toThrow('Carte impossible à créer')
  })
})

describe('partagerCarte', () => {
  const blob = new Blob(['png'], { type: 'image/png' })

  function fauxDocument() {
    const lien = { click: vi.fn() }
    return { lien, document: { createElement: () => lien } }
  }

  it('partage le PNG avec le menu du téléphone quand il sait le faire', async () => {
    const navigateur = { canShare: vi.fn(() => true), share: vi.fn(async () => {}) }

    await expect(partagerCarte(blob, navigateur, document)).resolves.toBe('partage')

    const { files, title, text } = navigateur.share.mock.calls[0][0]
    expect(files[0]).toMatchObject({ name: 'session-woovy.png', type: 'image/png' })
    expect(title).toBe('Ma session avec Woovy')
    expect(text).toBe('Je prends soin de l’eau avec Woovy')
  })

  it('ne fait rien de plus quand le surfeur annule le partage', async () => {
    const annulation = Object.assign(new Error('annulé'), { name: 'AbortError' })
    const navigateur = { canShare: () => true, share: vi.fn().mockRejectedValue(annulation) }
    const { lien, document: faux } = fauxDocument()

    await expect(partagerCarte(blob, navigateur, faux)).resolves.toBe('annule')
    expect(lien.click).not.toHaveBeenCalled()
  })

  it.each([
    ['le partage de fichiers n’existe pas', {}],
    ['le navigateur refuse ce fichier', { canShare: () => false }],
    ['le partage échoue', { canShare: () => true, share: vi.fn().mockRejectedValue(new Error('refusé')) }],
  ])('télécharge la carte quand %s', async (cas, navigateur) => {
    const creer = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:carte')
    const liberer = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {})
    const { lien, document: faux } = fauxDocument()

    await expect(partagerCarte(blob, navigateur, faux)).resolves.toBe('telechargement')

    expect(creer).toHaveBeenCalledWith(blob)
    expect(lien).toMatchObject({ href: 'blob:carte', download: 'session-woovy.png' })
    expect(lien.click).toHaveBeenCalled()
    expect(liberer).toHaveBeenCalledWith('blob:carte')
  })
})
