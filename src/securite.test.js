import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const RACINE = resolve(import.meta.dirname, '..')

function fichiersSources(dossier) {
  const resultats = []
  for (const entree of readdirSync(dossier, { withFileTypes: true })) {
    const chemin = join(dossier, entree.name)
    if (entree.isDirectory()) {
      resultats.push(...fichiersSources(chemin))
    } else if (/\.(js|jsx)$/.test(entree.name) && !entree.name.includes('.test.')) {
      resultats.push(chemin)
    }
  }
  return resultats
}

const TOUS_LES_SOURCES = ['src', 'api', 'partage'].flatMap((d) => fichiersSources(resolve(RACINE, d)))
const SOURCES_FRONT = fichiersSources(resolve(RACINE, 'src'))

describe('Sécurité et hygiène du code', () => {
  it('ne laisse aucun console.log ni primitive XSS/exécution dynamique dans le code source', () => {
    const interdits = [/\bconsole\.log\s*\(/, /\binnerHTML\b/, /\bdangerouslySetInnerHTML\b/, /\beval\s*\(/, /\bnew\s+Function\b/]
    for (const fichier of TOUS_LES_SOURCES) {
      const contenu = readFileSync(fichier, 'utf8')
      for (const motif of interdits) {
        expect(contenu, `${fichier} correspond à ${motif}`).not.toMatch(motif)
      }
    }
  })

  it('n’utilise aucune URL externe en http:// non chiffré', () => {
    for (const fichier of TOUS_LES_SOURCES) {
      const contenu = readFileSync(fichier, 'utf8')
      expect(contenu, fichier).not.toMatch(/http:\/\//)
    }
  })

  it('ne lit aucune clé secrète côté front (src/) et n’embarque aucun jeton en dur', () => {
    for (const fichier of SOURCES_FRONT) {
      const contenu = readFileSync(fichier, 'utf8')
      expect(contenu, fichier).not.toMatch(/SUPABASE_SECRET_KEY|ANTHROPIC_API_KEY|WINDY_API_KEY|SONAR_TOKEN/)
    }
    for (const fichier of TOUS_LES_SOURCES) {
      const contenu = readFileSync(fichier, 'utf8')
      expect(contenu, fichier).not.toMatch(/sk-ant-|eyJhbGciOi/)
    }
  })

  it('respecte les règles absolues du défi Toyota dans package.json, .gitignore et le workflow TPS', () => {
    const pkg = JSON.parse(readFileSync(resolve(RACINE, 'package.json'), 'utf8'))
    expect(pkg.scripts.test).toBe('vitest run')
    expect(pkg.devDependencies.vitest).toBe(pkg.devDependencies['@vitest/coverage-v8'])

    const gitignore = readFileSync(resolve(RACINE, '.gitignore'), 'utf8')
    expect(gitignore).toContain('.env')
    expect(gitignore).toContain('.vercel')
    expect(gitignore).toContain('.claude/worktrees/')

    const vercelignore = readFileSync(resolve(RACINE, '.vercelignore'), 'utf8')
    expect(vercelignore).toContain('**/*.test.js')
    expect(vercelignore).toContain('**/*.test.jsx')

    const workflow = readFileSync(resolve(RACINE, '.github/workflows/appeler-tps-challenge.yml'), 'utf8')
    expect(workflow).toContain('Haingue/nuitdelinfo2026/.github/workflows/quality.yml@v1')
    expect(workflow).toContain('spyder edn')
  })
})
