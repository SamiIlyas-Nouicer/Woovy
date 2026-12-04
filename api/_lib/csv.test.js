// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { BOM, COLONNES_EXPORT, cellule, sessionsEnCsv } from './csv.js'

describe('cellule', () => {
  it.each([
    [null, ''],
    [undefined, ''],
    [-1.444, '-1.444'],
    [0, '0'],
    ['La Gravière', 'La Gravière'],
    [['creme_solaire', 'autre'], 'creme_solaire|autre'],
    [[], ''],
  ])('%j → %j', (valeur, attendu) => {
    expect(cellule(valeur)).toBe(attendu)
  })

  it.each(['=1+1', '+33', '-2', '@SOMME(A1)', '\tx', '\rx'])('neutralise la formule %j', (texte) => {
    expect(cellule(texte).replace(/^"/, '')).toMatch(/^'/)
  })

  it('entoure de guillemets une cellule avec séparateur, guillemet ou saut de ligne', () => {
    expect(cellule('a;b')).toBe('"a;b"')
    expect(cellule('dit "non"')).toBe('"dit ""non"""')
    expect(cellule('ligne 1\nligne 2')).toBe('"ligne 1\nligne 2"')
  })
})

describe('sessionsEnCsv', () => {
  it('écrit le BOM et la ligne d’en-tête, même sans session', () => {
    expect(sessionsEnCsv([])).toBe(`${BOM}${COLONNES_EXPORT.join(';')}\r\n`)
  })

  it('écrit une ligne par session, dans l’ordre des colonnes', () => {
    const csv = sessionsEnCsv([
      {
        id: 'abc',
        cree_le: '2026-12-03T22:41:07.512Z',
        pseudo: 'lea_40',
        ville: 'Hossegor',
        spot: 'La Gravière',
        latitude: 43.67,
        longitude: -1.44,
        date_session: '2026-12-03',
        heure_debut: '08:15',
        heure_fin: '09:45',
        duree_minutes: 90,
        activite: 'surf',
        baigneurs: 4,
        pratiquants_nautiques: 12,
        bateaux_peche: 0,
        bateaux_loisir: 1,
        bateaux_voile: 0,
        produits: ['creme_solaire', 'autre'],
        produit_autre: 'wax',
        pollutions: ['dechets'],
        symptomes: [],
        observations: null,
      },
    ])

    expect(csv.split('\r\n')[1]).toBe(
      'abc;2026-12-03T22:41:07.512Z;lea_40;Hossegor;La Gravière;43.67;-1.44;2026-12-03;08:15;09:45;90;surf;4;12;0;1;0;creme_solaire|autre;wax;dechets;;',
    )
  })
})

describe('sobriété de l’export', () => {
  // Ancienne écriture (map + join), gardée ici comme référence du format.
  const reference = (sessions) => {
    const lignes = [COLONNES_EXPORT.join(';')]
    for (const session of sessions) lignes.push(COLONNES_EXPORT.map((colonne) => cellule(session[colonne])).join(';'))
    return `${BOM}${lignes.join('\r\n')}\r\n`
  }
  const session = (rang) => ({
    id: `id-${rang}`,
    cree_le: '2026-12-03T22:41:07.512Z',
    pseudo: rang % 2 ? `surfeur_${rang}` : '=SOMME(A1)',
    ville: 'Hossegor',
    spot: 'La Gravière',
    latitude: 43.67,
    longitude: -1.44,
    date_session: '2026-12-03',
    heure_debut: '08:15',
    heure_fin: rang % 3 ? '09:45' : undefined,
    duree_minutes: rang * 15,
    activite: 'surf',
    baigneurs: rang,
    produits: rang % 2 ? ['creme_solaire', 'autre'] : [],
    produit_autre: 'wax; "bio"',
    pollutions: ['dechets'],
    symptomes: [],
    observations: rang % 4 ? null : 'ligne 1\nligne 2',
  })

  it('produit le même fichier, au caractère près, que l’écriture avec map et join', () => {
    for (const nombre of [0, 1, 2, 57]) {
      const sessions = Array.from({ length: nombre }, (_, rang) => session(rang))
      expect(sessionsEnCsv(sessions)).toBe(reference(sessions))
    }
  })

  it('gèle la liste des colonnes', () => {
    expect(Object.isFrozen(COLONNES_EXPORT)).toBe(true)
    expect(() => COLONNES_EXPORT.push('mot_de_passe')).toThrow(TypeError)
    expect(COLONNES_EXPORT).toHaveLength(22)
  })
})
