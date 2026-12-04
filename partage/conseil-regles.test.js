import { describe, expect, it } from 'vitest'
import { NIVEAUX, conseilParRegles, estNiveau } from './conseil-regles.js'
import { CATALOGUE } from './produits.js'

const produit = (modifs = {}) => ({
  id: 'test',
  nom: 'Nom sans aucun indice',
  usage_surf: '',
  variantes: [{ tailles: [{ quantite_lot: 1 }] }],
  atouts: [],
  caracteristiques: [],
  entretien: { conseils: '', stockage: null, restriction: null, notice: null },
  garantie: null,
  ...modifs,
})

const niveauDePratique = (...valeurs) => [{ libelle: 'niveau de pratique', valeurs }]

describe('estNiveau', () => {
  it('accepte seulement debutant et expert', () => {
    expect(NIVEAUX).toEqual(['debutant', 'expert'])
    expect(estNiveau('debutant')).toBe(true)
    expect(estNiveau('expert')).toBe(true)
    expect(estNiveau('moyen')).toBe(false)
    expect(estNiveau(undefined)).toBe(false)
  })
})

describe('conseilParRegles', () => {
  it('refuse un niveau inconnu', () => {
    expect(() => conseilParRegles(produit(), 'moyen')).toThrow('Niveau inconnu')
  })

  it('donne un conseil différent par niveau pour chaque produit du catalogue', () => {
    for (const article of CATALOGUE) {
      const debutant = conseilParRegles(article, 'debutant')
      const expert = conseilParRegles(article, 'expert')
      expect(debutant).not.toBe('')
      expect(expert).not.toBe('')
      expect(debutant).not.toBe(expert)
    }
  })

  it('cite le texte fourni par la fiche pour le niveau, quand il existe', () => {
    const fiche = produit({ usage_surf: 'Pour aller au spot', texte_debutant: 'Texte simple fourni.' })
    expect(conseilParRegles(fiche, 'debutant')).toBe('Texte simple fourni.')
    expect(conseilParRegles(CATALOGUE[2], 'expert')).toBe(CATALOGUE[2].texte_expert)
  })

  it('ne lit pas le nom du produit', () => {
    const article = CATALOGUE[1]
    for (const niveau of NIVEAUX) {
      expect(conseilParRegles({ ...article, nom: 'Autre nom' }, niveau)).toBe(conseilParRegles(article, niveau))
    }
  })

  describe('niveau débutant', () => {
    it('reprend l’usage en surf en finissant la phrase', () => {
      expect(conseilParRegles(produit({ usage_surf: 'Pour aller au spot' }), 'debutant')).toBe('Pour aller au spot.')
    })

    it('rassure quand le produit convient pour débuter', () => {
      const texte = conseilParRegles(produit({ caracteristiques: niveauDePratique('tous niveaux') }), 'debutant')
      expect(texte).toContain('convient pour débuter')
    })

    it('prévient quand le produit vise des pratiquants confirmés', () => {
      const texte = conseilParRegles(produit({ caracteristiques: niveauDePratique('confirmé') }), 'debutant')
      expect(texte).toContain('pratiquants confirmés')
    })

    it('ne dit rien du niveau quand la donnée manque ou ne parle pas de niveau', () => {
      expect(conseilParRegles(produit({ caracteristiques: niveauDePratique('loisir') }), 'debutant')).toBe('')
    })

    it('rappelle la restriction, la notice et la première consigne d’entretien', () => {
      const texte = conseilParRegles(
        produit({
          entretien: {
            conseils: 'Laver à 30 °C.\nSécher à plat.',
            stockage: null,
            restriction: 'Poids maximal 110 kg',
            notice: 'https://exemple.test/notice.pdf',
          },
        }),
        'debutant',
      )
      expect(texte).toBe(
        'À respecter : Poids maximal 110 kg. Lis la notice avant la première utilisation. Entretien : Laver à 30 °C.',
      )
    })
  })

  describe('niveau expert', () => {
    it('cite au plus trois points forts', () => {
      const atouts = ['a', 'b', 'c', 'd'].map((titre) => ({ titre, texte: '' }))
      expect(conseilParRegles(produit({ atouts }), 'expert')).toContain('Ses points forts : a, b, c.')
    })

    it('reprend la consigne du catalogue sur le milieu salin', () => {
      const texte = conseilParRegles(
        produit({ entretien: { conseils: '', stockage: 'Au sec. En milieu salin, rincer.', restriction: null } }),
        'expert',
      )
      expect(texte).toContain('Près de la mer : en milieu salin, rincer.')
    })

    it('donne un conseil général contre le sel quand le catalogue n’en parle pas', () => {
      expect(conseilParRegles(produit(), 'expert')).toBe(
        'Près de la mer : rince ton matériel à l’eau douce après chaque session, le sel et le sable l’usent plus vite.',
      )
    })

    it('parle du lot quand une taille se vend par plusieurs pièces', () => {
      const variantes = [{ tailles: [{ quantite_lot: 1 }, { quantite_lot: 3 }] }]
      expect(conseilParRegles(produit({ variantes }), 'expert')).toContain('Vendu par lot de 3')
    })

    it.each([
      [{ annees: 1, detail: null }, 'Garantie : 1 an.'],
      [{ annees: 2, detail: null }, 'Garantie : 2 ans.'],
      [{ annees: 2, detail: 'Garantie à vie pour le cadre' }, 'Garantie à vie pour le cadre.'],
    ])('résume la garantie %j', (garantie, attendu) => {
      expect(conseilParRegles(produit({ garantie }), 'expert').endsWith(attendu)).toBe(true)
    })

    it('ne dit rien d’une garantie sans durée', () => {
      expect(conseilParRegles(produit({ garantie: { annees: 0, detail: null } }), 'expert')).not.toContain('Garantie')
    })
  })
})
