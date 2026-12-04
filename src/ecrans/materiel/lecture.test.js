import { describe, expect, it } from 'vitest'
import { CATALOGUE } from '../../../partage/produits.js'
import {
  PREFERENCES_PAR_DEFAUT,
  changerTaille,
  ecrirePreferences,
  lirePreferences,
  resumeVocal,
  sectionsAffichees,
} from './lecture.js'

const stockage = (contenu = {}) => ({
  donnees: { ...contenu },
  getItem(cle) {
    return this.donnees[cle] ?? null
  },
  setItem(cle, valeur) {
    this.donnees[cle] = valeur
  },
})

describe('préférences de lecture', () => {
  it('donne les réglages par défaut sans rien de retenu', () => {
    expect(lirePreferences(stockage())).toEqual(PREFERENCES_PAR_DEFAUT)
  })

  it('relit ce qui a été retenu', () => {
    const memoire = stockage()
    ecrirePreferences(memoire, { epuree: true, taille: 150 })

    expect(lirePreferences(memoire)).toEqual({ epuree: true, taille: 150 })
  })

  it('ignore des réglages abîmés ou inconnus', () => {
    expect(lirePreferences(stockage({ 'woovy-lecture': '{pas du json' }))).toEqual(PREFERENCES_PAR_DEFAUT)
    expect(lirePreferences(stockage({ 'woovy-lecture': '{"epuree":"oui","taille":300}' }))).toEqual(PREFERENCES_PAR_DEFAUT)
  })

  it('ne bloque pas la page quand le stockage refuse l’écriture', () => {
    const plein = {
      setItem() {
        throw new Error('QuotaExceededError')
      },
    }

    expect(() => ecrirePreferences(plein, PREFERENCES_PAR_DEFAUT)).not.toThrow()
  })
})

describe('changerTaille', () => {
  it('avance et recule d’un pas sans sortir des bornes', () => {
    expect(changerTaille(100, 1)).toBe(125)
    expect(changerTaille(150, 1)).toBe(150)
    expect(changerTaille(125, -1)).toBe(100)
    expect(changerTaille(100, -1)).toBe(100)
  })

  it('repart de la plus petite taille si la taille est inconnue', () => {
    expect(changerTaille(90, 1)).toBe(125)
  })
})

describe('sectionsAffichees', () => {
  const sections = ['choix', 'guide', 'composants', 'atouts', 'accessoires', 'tests']

  it('garde tout en lecture normale', () => {
    expect(sectionsAffichees(sections, false)).toBe(sections)
  })

  it('ne garde que le choix, le guide et les points forts en lecture épurée', () => {
    expect(sectionsAffichees(sections, true)).toEqual(['choix', 'guide', 'atouts'])
  })
})

describe('resumeVocal', () => {
  const [chaussettes, velo] = CATALOGUE

  it('résume le produit pour la taille choisie, avec trois points forts', () => {
    const resume = resumeVocal(velo, { variante: 0, taille: 'L' })

    expect(resume).toMatch(/^Vélo gravel SRAM Apex 1x12v, GRVL AF Beige, de VAN RYSEL\. Prix : 1\s149,99\s€ en taille L\./)
    expect(resume).toMatch(/Noté 4,5 sur 5 par 137 clients\./)
    expect(resume).toContain('Points forts : nombre de vitesses : Transmission SRAM APEX')
    expect(resume).not.toContain('légèreté')
    expect(resume).toMatch(/Côté surf : Pour rejoindre le spot sans voiture/)
  })

  it('ne double pas le point final d’un point fort', () => {
    expect(resumeVocal(chaussettes, { variante: 1, taille: '39/42' })).not.toContain('..')
  })

  it('saute les points forts et l’usage en surf absents', () => {
    const sobre = { ...velo, atouts: [], usage_surf: null }

    expect(resumeVocal(sobre, { variante: 0, taille: 'M' })).not.toMatch(/Points forts|Côté surf/)
  })

  it('termine par le conseil du niveau quand il est arrivé', () => {
    expect(resumeVocal(velo, { variante: 0, taille: 'L' }, 'Règle la selle.')).toMatch(/ Conseil pour ton niveau : Règle la selle\.$/)
    expect(resumeVocal(velo, { variante: 0, taille: 'L' })).not.toContain('Conseil')
  })

  it('lit d’abord le résumé écrit pour la voix quand la fiche en fournit un', () => {
    const creme = CATALOGUE[3]
    const resume = resumeVocal(creme, { variante: 0, taille: '100 ml' })
    expect(resume.startsWith(creme.resume_audio)).toBe(true)
    expect(resume).toContain('Crème solaire minérale')
  })
})
