// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import {
  ErreurOpenMeteo,
  NOMBRE_HEURES,
  SOURCE,
  adressesOpenMeteo,
  chercherConditions,
  lireComplement,
  fusionnerConditions,
  lirePosition,
} from './open-meteo.js'

const parametres = (texte) => new URLSearchParams(texte)

const MARINE = {
  latitude: 43.708336,
  longitude: -1.4583282,
  hourly: {
    time: ['2026-12-04T00:00', '2026-12-04T01:00'],
    wave_height: [1.52, 1.5],
    wave_direction: [299, 299],
    wave_period: [11.3, 11.25],
    swell_wave_height: [1.5, 1.48],
    swell_wave_direction: [299, 298],
    swell_wave_period: [9.4, 9.35],
    sea_surface_temperature: [15.1, 15.1],
    sea_level_height_msl: [0.6, 0.56],
  },
}

const METEO = {
  latitude: 43.67,
  longitude: -1.44,
  hourly: {
    time: ['2026-12-04T00:00', '2026-12-04T01:00'],
    temperature_2m: [7.4, 7.3],
    wind_speed_10m: [7.1, 6.3],
    wind_direction_10m: [119, 116],
    wind_gusts_10m: [7.6, 7.2],
    weather_code: [0, 3],
  },
}

const reponseJson = (corps, ok = true, status = 200) => ({ ok, status, json: async () => corps })

describe('lirePosition', () => {
  it('lit et arrondit la position à 0,01°', () => {
    expect(lirePosition(parametres('latitude=43.6723&longitude=-1.4449'))).toEqual({
      valide: true,
      position: { latitude: 43.67, longitude: -1.44 },
    })
  })

  it('refuse une position absente, vide ou hors limites', () => {
    expect(lirePosition(parametres('')).erreurs).toEqual({
      latitude: 'Latitude invalide (entre -90 et 90).',
      longitude: 'Longitude invalide (entre -180 et 180).',
    })
    expect(lirePosition(parametres('latitude=%20&longitude=181')).valide).toBe(false)
    expect(lirePosition(parametres('latitude=abc&longitude=0')).erreurs).toHaveProperty('latitude')
  })
})

describe('adressesOpenMeteo', () => {
  it('demande 48 heures, à l’heure de Paris, vent en nœuds pour la météo', () => {
    const { marine, meteo } = adressesOpenMeteo({ latitude: 43.67, longitude: -1.44 })
    const urlMarine = new URL(marine)
    const urlMeteo = new URL(meteo)

    expect(urlMarine.origin).toBe('https://marine-api.open-meteo.com')
    expect(urlMarine.searchParams.get('hourly')).toContain('sea_level_height_msl')
    expect(urlMarine.searchParams.get('forecast_hours')).toBe(String(NOMBRE_HEURES))
    expect(urlMarine.searchParams.get('timezone')).toBe('Europe/Paris')
    expect(urlMarine.searchParams.has('wind_speed_unit')).toBe(false)

    expect(urlMeteo.origin).toBe('https://api.open-meteo.com')
    expect(urlMeteo.searchParams.get('hourly')).toContain('weather_code')
    expect(urlMeteo.searchParams.get('wind_speed_unit')).toBe('kn')
    expect(urlMeteo.searchParams.get('latitude')).toBe('43.67')
  })
})

describe('fusionnerConditions', () => {
  it('fusionne les deux réponses heure par heure', () => {
    const conditions = fusionnerConditions(MARINE, METEO)

    expect(conditions.position).toEqual({ latitude: 43.708336, longitude: -1.4583282 })
    expect(conditions.source).toEqual(SOURCE)
    expect(conditions.heures).toHaveLength(2)
    expect(conditions.actuel).toEqual({
      heure: '2026-12-04T00:00',
      vagues_m: 1.52,
      vagues_direction: 299,
      vagues_periode_s: 11.3,
      houle_m: 1.5,
      houle_direction: 299,
      houle_periode_s: 9.4,
      eau_c: 15.1,
      niveau_mer_m: 0.6,
      air_c: 7.4,
      vent_noeuds: 7.1,
      vent_direction: 119,
      rafales_noeuds: 7.6,
      code_meteo: 0,
      uv: null,
    })
    expect(conditions.heures[1].code_meteo).toBe(3)
  })

  it('met null quand une heure ou une variable manque d’un côté', () => {
    const marine = { ...MARINE, hourly: { time: ['2026-12-04T01:00'], wave_height: [1.4] } }
    const conditions = fusionnerConditions(marine, METEO)

    expect(conditions.actuel.vagues_m).toBeNull()
    expect(conditions.actuel.air_c).toBe(7.4)
    expect(conditions.heures[1].vagues_m).toBe(1.4)
    expect(conditions.heures[1].eau_c).toBeNull()
  })

  it('range les heures dans l’ordre chronologique', () => {
    const meteo = { hourly: { time: ['2026-12-04T10:00', '2026-12-04T09:00'], temperature_2m: [9, 8] } }
    const marine = { hourly: { time: ['2026-12-04T08:00'], wave_height: [1] } }
    expect(fusionnerConditions(marine, meteo).heures.map(({ heure }) => heure)).toEqual([
      '2026-12-04T08:00',
      '2026-12-04T09:00',
      '2026-12-04T10:00',
    ])
  })

  it('garde au plus 48 heures', () => {
    const time = Array.from({ length: 60 }, (_, rang) => `2026-12-${String(4 + Math.floor(rang / 24)).padStart(2, '0')}T${String(rang % 24).padStart(2, '0')}:00`)
    expect(fusionnerConditions({ hourly: { time } }, {}).heures).toHaveLength(NOMBRE_HEURES)
  })

  it('reste lisible quand les réponses sont vides', () => {
    expect(fusionnerConditions(null, { latitude: 1, longitude: 2 })).toEqual({
      position: { latitude: 1, longitude: 2 },
      actuel: null,
      heures: [],
      source: SOURCE,
    })
    expect(fusionnerConditions(undefined, undefined).position).toEqual({ latitude: null, longitude: null })
  })
})

describe('chercherConditions', () => {
  it('interroge les deux API en parallèle', async () => {
    const chercher = vi.fn(async (url) => reponseJson(url.includes('marine') ? MARINE : METEO))

    const conditions = await chercherConditions({ latitude: 43.67, longitude: -1.44 }, chercher)

    expect(chercher).toHaveBeenCalledTimes(3)
    expect(conditions.actuel.houle_m).toBe(1.5)
    expect(conditions.actuel.vent_noeuds).toBe(7.1)
  })

  it('lève une ErreurOpenMeteo si une API répond en erreur', async () => {
    const chercher = vi.fn(async (url) => (url.includes('marine') ? reponseJson({}, false, 429) : reponseJson(METEO)))

    await expect(chercherConditions({ latitude: 0, longitude: 0 }, chercher)).rejects.toThrow(ErreurOpenMeteo)
  })
})

describe('pluie des 48 heures, soleil et UV', () => {
  const heuresAvant = (nombre) =>
    Array.from({ length: nombre }, (_, rang) => `2026-12-0${2 + Math.floor(rang / 24)}T${String(rang % 24).padStart(2, '0')}:00`)
  const COMPLEMENT = {
    hourly: { time: [...heuresAvant(62), '2026-12-04T14:00', '2026-12-04T15:00'], precipitation: [...Array(14).fill(5), ...Array(48).fill(0.25), 9, 9] },
    daily: { time: ['2026-12-02', '2026-12-03', '2026-12-04'], sunrise: ['a', 'b', '2026-12-04T08:12'], sunset: ['c', 'd', '2026-12-04T17:21'] },
  }

  it('demande la pluie des deux derniers jours, le soleil du jour et l’indice UV', () => {
    const { meteo, complement } = adressesOpenMeteo({ latitude: 43.67, longitude: -1.44 })
    const url = new URL(complement)

    expect(new URL(meteo).searchParams.get('hourly')).toContain('uv_index')
    expect(url.origin).toBe('https://api.open-meteo.com')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      latitude: '43.67',
      longitude: '-1.44',
      hourly: 'precipitation',
      daily: 'sunrise,sunset',
      timezone: 'Europe/Paris',
      past_days: '2',
      forecast_days: '1',
    })
  })

  it('cumule les 48 heures avant maintenant, sans l’heure en cours ni les suivantes', () => {
    expect(lireComplement(COMPLEMENT, '2026-12-04T14:00')).toEqual({
      pluie_48h_mm: 12,
      soleil: { lever: '2026-12-04T08:12', coucher: '2026-12-04T17:21' },
    })
  })

  it('rend des valeurs absentes sans réponse, sans heure ou sans données', () => {
    const absent = { pluie_48h_mm: null, soleil: null }
    expect(lireComplement(null, '2026-12-04T14:00')).toEqual(absent)
    expect(lireComplement(COMPLEMENT, undefined)).toEqual(absent)
    expect(lireComplement({}, '2026-12-04T14:00')).toEqual(absent)
    expect(lireComplement({ hourly: { time: ['2026-12-04T13:00'], precipitation: [null] } }, '2026-12-04T14:00')).toEqual(absent)
  })

  it('ajoute le complément aux conditions, et s’en passe s’il échoue', async () => {
    const reponseJson = (corps, ok = true) => ({ ok, status: ok ? 200 : 500, json: async () => corps })
    const marine = { hourly: { time: ['2026-12-04T14:00'], wave_height: [1.5] } }
    const meteo = { hourly: { time: ['2026-12-04T14:00'], uv_index: [4.2] } }
    const chercher = (complementOk) =>
      vi.fn(async (url) => {
        if (url.includes('marine')) return reponseJson(marine)
        return url.includes('past_days') ? reponseJson(COMPLEMENT, complementOk) : reponseJson(meteo)
      })

    const avec = await chercherConditions({ latitude: 43.67, longitude: -1.44 }, chercher(true))
    expect(avec.actuel.uv).toBe(4.2)
    expect(avec.pluie_48h_mm).toBe(12)
    expect(avec.soleil.lever).toBe('2026-12-04T08:12')

    const sans = await chercherConditions({ latitude: 43.67, longitude: -1.44 }, chercher(false))
    expect(sans.actuel.vagues_m).toBe(1.5)
    expect(sans.pluie_48h_mm).toBeNull()
    expect(sans.soleil).toBeNull()
  })
})
