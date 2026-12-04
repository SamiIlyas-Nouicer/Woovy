// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { decalerJours, lundiDe } from './semaine.js'

describe('semaine', () => {
  it('trouve le lundi de la semaine pour n’importe quel jour (y compris dimanche et lundi)', () => {
    expect(lundiDe('2026-12-03')).toBe('2026-11-30')
    expect(lundiDe('2026-11-30')).toBe('2026-11-30')
    expect(lundiDe('2026-12-06')).toBe('2026-11-30')
    // Deuxième appel servi depuis le cache.
    expect(lundiDe('2026-12-03')).toBe('2026-11-30')
  })

  it('borne le cache de lundiDe au-delà de 400 dates distinctes', () => {
    let date = '2025-01-01'
    for (let i = 0; i < 405; i += 1) {
      expect(lundiDe(date)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      date = decalerJours(date, 1)
    }
  })

  it('décale une date ISO en avant ou en arrière', () => {
    expect(decalerJours('2026-12-03', -7)).toBe('2026-11-26')
    expect(decalerJours('2026-12-31', 1)).toBe('2027-01-01')
  })
})
