import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const RACINE = resolve(import.meta.dirname, '..')

describe('Installabilité téléphone (PWA) et partage', () => {
  it('déclare un manifest web valide pointant vers des icônes existantes', () => {
    const manifest = JSON.parse(readFileSync(resolve(RACINE, 'public/manifest.webmanifest'), 'utf8'))

    expect(manifest.short_name).toBe('Woovy')
    expect(manifest.lang).toBe('fr')
    expect(manifest.display).toBe('standalone')
    expect(manifest.start_url).toBe('/')
    expect(manifest.theme_color).toBe('#7E64E8')
    expect(manifest.background_color).toBe('#7E64E8')
    expect(manifest.icons.map((icone) => icone.sizes)).toEqual(['192x192', '512x512'])
    for (const icone of manifest.icons) {
      expect(existsSync(resolve(RACINE, 'public', icone.src.replace(/^\//, '')))).toBe(true)
    }
  })

  it('relie le manifest et les métadonnées Open Graph dans index.html', () => {
    const html = readFileSync(resolve(RACINE, 'index.html'), 'utf8')

    expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest" />')
    expect(html).toContain('property="og:title"')
    expect(html).toContain('property="og:description"')
    expect(html).toContain('property="og:locale" content="fr_FR"')
    expect(html).toContain('<meta property="og:image" content="https://woovy.vercel.app/apercu_lien_woovy.png" />')
    expect(html).toContain('property="og:image:width" content="1200"')
    expect(html).toContain('property="og:image:height" content="630"')
    expect(html).toContain('<meta name="theme-color" content="#7E64E8" />')
    for (const fichier of ['favicon-48.png', 'apple-touch-icon.png', 'apercu_lien_woovy.png']) {
      expect(html).toContain(`/${fichier}`)
      expect(existsSync(resolve(RACINE, 'public', fichier))).toBe(true)
    }
    expect(existsSync(resolve(RACINE, 'public/favicon.svg'))).toBe(false)
  })
})
