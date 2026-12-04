import { describe, expect, it } from 'vitest'
import {
  CATALOGUE,
  estVenduParLot,
  formaterPrix,
  gabaritDe,
  groupesVitrine,
  plageEau,
  remiseDe,
  sectionsDe,
  tailleParDefaut,
  trouverProduit,
  varianteParDefaut,
} from './produits.js'

const taille = (modifs = {}) => ({
  taille: 'M',
  prix: 10,
  prix_precedent: null,
  quantite_lot: 1,
  prix_unitaire: null,
  disponible: true,
  magasins: 0,
  ...modifs,
})

const produit = (modifs = {}) => ({
  id: 'test',
  nom: 'Produit sans indice dans le nom',
  variantes: [{ libelle: 'Unique', image: null, disponible: true, tailles: [taille()] }],
  atouts: [],
  caracteristiques: [],
  details: [],
  entretien: { conseils: '', notice: null },
  tests: '',
  impact_co2_kg: null,
  ...modifs,
})

const detail = { titre: 'Composant', texte: 'Description' }

describe('catalogue', () => {
  it('contient les deux produits Decathlon avec les champs attendus', () => {
    expect(CATALOGUE.map(({ id }) => id)).toEqual(['chaussettes-rs-100', 'velo-gravel-grvl-af', 'combinaison-surf-demo', 'creme-solaire-demo'])
    for (const article of CATALOGUE.slice(0, 2)) {
      expect(article.nom).not.toBe('')
      expect(article.usage_surf).not.toBe('')
      expect(article.variantes.length).toBeGreaterThan(0)
      expect(article.images.length).toBeGreaterThan(0)
      for (const variante of article.variantes) {
        expect(variante.image.startsWith('https://contents.mediadecathlon.com/')).toBe(true)
        expect(variante.image.endsWith('f=480x0')).toBe(true)
        expect(variante.tailles.length).toBeGreaterThan(0)
      }
    }
  })

  it('retrouve un produit par son identifiant', () => {
    expect(trouverProduit('velo-gravel-grvl-af').marque).toBe('VAN RYSEL')
    expect(trouverProduit('inconnu')).toBeNull()
  })

  it('donne un gabarit différent aux deux produits fournis', () => {
    expect(CATALOGUE.map(gabaritDe)).toEqual(['lot', 'technique', 'simple', 'simple'])
  })
})

describe('gabaritDe : d’après les données seulement', () => {
  it('est « simple » sans lot, sans notice et avec peu de composants', () => {
    expect(gabaritDe(produit({ details: [detail, detail, detail] }))).toBe('simple')
  })

  it('est « lot » quand une taille se vend par plusieurs', () => {
    const parLot = produit({ variantes: [{ libelle: 'A', disponible: true, tailles: [taille(), taille({ quantite_lot: 3 })] }] })

    expect(estVenduParLot(parLot)).toBe(true)
    expect(gabaritDe(parLot)).toBe('lot')
  })

  it('est « technique » avec quatre composants décrits', () => {
    expect(gabaritDe(produit({ details: [detail, detail, detail, detail] }))).toBe('technique')
  })

  it('est « technique » avec une notice, même vendu par lot', () => {
    const avecNotice = produit({
      entretien: { conseils: '', notice: 'https://exemple.test/notice.pdf' },
      variantes: [{ libelle: 'A', disponible: true, tailles: [taille({ quantite_lot: 2 })] }],
    })

    expect(gabaritDe(avecNotice)).toBe('technique')
  })

  it('ne dépend pas du nom du produit', () => {
    const donnees = { details: [detail, detail, detail, detail] }

    expect(gabaritDe(produit({ ...donnees, nom: 'Chaussettes' }))).toBe(gabaritDe(produit({ ...donnees, nom: 'Vélo' })))
  })
})

describe('sectionsDe', () => {
  it('ne garde que le choix quand le produit n’a aucune autre donnée', () => {
    expect(sectionsDe(produit())).toEqual(['choix'])
  })

  it('suit l’ordre du gabarit « lot » et affiche l’impact carbone', () => {
    const complet = produit({
      variantes: [{ libelle: 'A', disponible: true, tailles: [taille({ quantite_lot: 3, magasins: 12 })] }],
      atouts: [{ titre: 'Résistance', texte: 'Renforts' }],
      caracteristiques: [{ libelle: 'matière', valeurs: ['coton'] }],
      entretien: { conseils: 'Laver à 40 °C.', notice: null },
      tests: 'Testé en laboratoire.',
      impact_co2_kg: { total: 1.45 },
    })

    expect(sectionsDe(complet)).toEqual(['choix', 'atouts', 'caracteristiques', 'entretien', 'seconde_vie', 'impact', 'tests'])
  })

  it('met les composants en tête du gabarit « technique » et ajoute les magasins', () => {
    const complet = produit({
      variantes: [{ libelle: 'A', disponible: true, tailles: [taille({ magasins: 6 })] }],
      details: [detail, detail, detail, detail],
      atouts: [{ titre: 'Légèreté', texte: '10 kg' }],
      caracteristiques: [{ libelle: 'freins', valeurs: ['disques'] }],
      entretien: { conseils: 'Lubrifier.', notice: null },
      tests: 'Norme ISO 4210.',
      impact_co2_kg: { total: 100 },
    })

    expect(sectionsDe(complet)).toEqual([
      'choix',
      'composants',
      'caracteristiques',
      'atouts',
      'magasins',
      'entretien',
      'seconde_vie',
      'tests',
    ])
  })

  it('donne des sections différentes aux deux produits fournis', () => {
    const [lot, technique] = CATALOGUE.map(sectionsDe)

    expect(lot).toContain('impact')
    expect(lot).not.toContain('composants')
    expect(technique).toContain('composants')
    expect(technique).toContain('magasins')
    expect(technique).not.toContain('impact')
  })

  it('ajoute le guide des tailles, les accessoires et la Seconde Vie aux deux produits fournis', () => {
    for (const sections of CATALOGUE.slice(0, 2).map(sectionsDe)) {
      expect(sections).toEqual(expect.arrayContaining(['guide', 'accessoires', 'seconde_vie']))
    }
  })
})

describe('prix et choix par défaut', () => {
  it('formate un prix en euros', () => {
    expect(formaterPrix(1149.99)).toMatch(/^1\s149,99\s€$/)
  })

  it.each([
    [{ prix: 1149.99, prix_precedent: 1349.99 }, 15],
    [{ prix: 10, prix_precedent: null }, null],
    [{ prix: 10, prix_precedent: 10 }, null],
    [{ prix: 10, prix_precedent: 8 }, null],
  ])('calcule la remise de %o : %s', (prix, attendu) => {
    expect(remiseDe(prix)).toBe(attendu)
  })

  it('choisit la première variante disponible, sinon la première', () => {
    const variantes = [
      { libelle: 'A', disponible: false, tailles: [taille()] },
      { libelle: 'B', disponible: true, tailles: [taille()] },
    ]

    expect(varianteParDefaut(produit({ variantes }))).toBe(1)
    expect(varianteParDefaut(produit({ variantes: [variantes[0]] }))).toBe(0)
  })

  it('choisit la première taille disponible, sinon la première', () => {
    const tailles = [taille({ taille: 'S', disponible: false }), taille({ taille: 'M' })]

    expect(tailleParDefaut({ tailles })).toBe('M')
    expect(tailleParDefaut({ tailles: [tailles[0]] })).toBe('S')
  })
})

describe('produits de démonstration pour surfer', () => {
  const [chaussettes, velo, combinaison, creme] = CATALOGUE

  it('garde les textes fournis, sans photo ni lien, et le dit', () => {
    for (const article of [combinaison, creme]) {
      expect(article.demonstration).toBe(true)
      expect(article.marque).toBe('DÉMO OCÉAN')
      expect(article.images).toEqual([])
      expect(article.source).toBeNull()
      expect(article.logo_marque).toBeUndefined()
      expect(article.texte_debutant).toContain('Produit de démonstration')
      expect(article.texte_expert).not.toBe('')
      expect(article.resume_audio).toContain('produit de démonstration')
      expect(article.variantes.every((variante) => variante.image === null)).toBe(true)
    }
    expect(new Set(combinaison.variantes.map(({ libelle }) => libelle)).size).toBe(2)
  })

  it('garde le logo de marque fourni par Decathlon pour les deux autres', () => {
    for (const article of [chaussettes, velo]) {
      expect(article.logo_marque).toMatch(/^https:\/\/contents\.mediadecathlon\.com\/b\d+\//)
      expect(article.demonstration).toBeUndefined()
    }
  })

  it('range la vitrine d’après les sports de la fiche', () => {
    expect(groupesVitrine(CATALOGUE).map(({ cle, produits }) => [cle, produits.map(({ id }) => id)])).toEqual([
      ['pour_surfer', ['combinaison-surf-demo', 'creme-solaire-demo']],
      ['pour_spot', ['chaussettes-rs-100', 'velo-gravel-grvl-af']],
    ])
    expect(groupesVitrine([velo]).map(({ cle }) => cle)).toEqual(['pour_spot'])
  })

  it('lit les températures d’eau couvertes dans les points forts', () => {
    expect(plageEau(combinaison)).toEqual({ min: 11, max: 15 })
    expect(plageEau(creme)).toBeNull()
    expect(plageEau({ atouts: [{ texte: 'Pour une eau de 18 à 22 °C.' }] })).toEqual({ min: 18, max: 22 })
  })
})
