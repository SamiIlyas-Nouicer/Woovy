// @vitest-environment node
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ACTIVITES, POLLUTIONS, PRODUITS, SYMPTOMES } from '../../partage/session.js'
import { TECHNIQUES_LEGERETE } from '../../src/donnees/memoire.js'

const RACINE = resolve(import.meta.dirname, '../..')

describe('Cohérence contrat API et base de données', () => {
  const docApi = readFileSync(resolve(RACINE, 'docs/api.md'), 'utf8')
  const docBase = readFileSync(resolve(RACINE, 'docs/base-de-donnees.md'), 'utf8')

  it('documente chaque route exposée dans api/ dans docs/api.md', () => {
    const routes = readdirSync(resolve(RACINE, 'api'))
      .filter((nom) => nom.endsWith('.js') && !nom.startsWith('_'))
      .map((nom) => nom.replace(/\.js$/, ''))

    expect(routes.length).toBeGreaterThanOrEqual(8)
    for (const route of routes) {
      expect(docApi, `Route /api/${route} absente de docs/api.md`).toContain(`/api/${route}`)
    }
  })

  it('documente toutes les variables d’environnement serveur dans .env.example', () => {
    const envExemple = readFileSync(resolve(RACINE, '.env.example'), 'utf8')
    const fichiersApi = [
      ...readdirSync(resolve(RACINE, 'api'))
        .filter((nom) => nom.endsWith('.js') && !nom.includes('.test.'))
        .map((nom) => resolve(RACINE, 'api', nom)),
      ...readdirSync(resolve(RACINE, 'api/_lib'))
        .filter((nom) => nom.endsWith('.js') && !nom.includes('.test.'))
        .map((nom) => resolve(RACINE, 'api/_lib', nom)),
    ]
    const variables = new Set(['SUPABASE_URL', 'SUPABASE_SECRET_KEY', 'ANTHROPIC_API_KEY', 'WINDY_API_KEY'])
    for (const fichier of fichiersApi) {
      for (const [, nom] of readFileSync(fichier, 'utf8').matchAll(/process\.env\.([A-Z0-9_]+)/g)) {
        variables.add(nom)
      }
    }
    for (const nom of variables) {
      expect(envExemple, `Variable ${nom} absente de .env.example`).toContain(`${nom}=`)
    }
  })

  it('documente tous les codes de partage/session.js dans docs/api.md', () => {
    for (const code of [...ACTIVITES, ...PRODUITS, ...POLLUTIONS, ...SYMPTOMES]) {
      expect(docApi, `Code ${code} absent de docs/api.md`).toContain(`\`${code}\``)
    }
  })

  it('documente les tables sessions et conseils_ia avec RLS activé dans docs/base-de-donnees.md', () => {
    expect(docBase).toContain('create table sessions')
    expect(docBase).toContain('create table conseils_ia')
    expect(docBase).toContain('alter table sessions enable row level security')
    expect(docBase).toContain('alter table conseils_ia enable row level security')
  })

  it('pointe vers des fichiers existants dans les techniques Red Bull et le rapport Salvia dev', () => {
    for (const technique of TECHNIQUES_LEGERETE) {
      for (const chemin of technique.fichier.split('·').map((morceau) => morceau.trim())) {
        expect(existsSync(resolve(RACINE, chemin)), `${chemin} introuvable`).toBe(true)
      }
    }

    const rapport = readFileSync(resolve(RACINE, 'greenskill/RAPPORT.md'), 'utf8')
    const liens = [...rapport.matchAll(/\]\(([^)]+\.(?:md|patch))\)/g)].map(([, cible]) => cible)
    expect(liens.length).toBeGreaterThanOrEqual(5)
    for (const cible of liens) {
      expect(existsSync(resolve(RACINE, 'greenskill', cible)), `Lien cassé dans RAPPORT.md : ${cible}`).toBe(true)
    }
  })
})
