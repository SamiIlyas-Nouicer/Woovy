// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import conditions from '../conditions.js'
import webcam, { MESSAGE_WEBCAM } from '../webcam.js'
import { MESSAGES_HTTP } from './http.js'
import { adresseWindy, estAdresseWindy, lireWebcam } from './windy.js'

const appeler = (chemin) => webcam.fetch(new Request(`https://woovy.test${chemin}`))
const POSITION = { latitude: 43.48, longitude: -1.57 }

const camera = (id, latitude, extra = {}) => ({
  webcamId: id,
  title: `Webcam ${id}`,
  location: { latitude, longitude: -1.57 },
  images: {
    current: { preview: `https://imgproxy.windy.com/${id}/preview.jpg?token=t` },
    sizes: { preview: { width: 400, height: 224 } },
  },
  urls: { detail: `https://www.windy.com/webcams/${id}` },
  ...extra,
})

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe('lireWebcam', () => {
  it('garde la webcam la plus proche du spot', () => {
    expect(lireWebcam({ webcams: [camera(1, 44), camera(2, 43.5), camera(3, 45)] }, POSITION)).toEqual({
      titre: 'Webcam 2',
      image: 'https://imgproxy.windy.com/2/preview.jpg?token=t',
      largeur: 400,
      hauteur: 224,
      lien: 'https://www.windy.com/webcams/2',
    })
  })

  it('écarte les adresses qui ne viennent pas de Windy et complète ce qui manque', () => {
    const ailleurs = camera(1, 43.5, { urls: { detail: 'https://exemple.test/1' } })
    const sansRien = camera(2, 44, { title: undefined, location: undefined, images: { current: camera(2).images.current } })

    expect(lireWebcam({ webcams: [ailleurs, sansRien, null] }, POSITION)).toMatchObject({ titre: '', largeur: 400, hauteur: 224 })
    expect(lireWebcam({ webcams: [sansRien, camera(3, 44)] }, POSITION).titre).toBe('Webcam 3')
    expect(lireWebcam({ webcams: [ailleurs] }, POSITION)).toBeNull()
    expect(lireWebcam({ webcams: 'non' }, POSITION)).toBeNull()
    expect(lireWebcam(null, POSITION)).toBeNull()
  })

  it('reconnaît les adresses https de Windy', () => {
    expect(estAdresseWindy('https://windy.com/webcams/1')).toBe(true)
    expect(estAdresseWindy('https://faux-windy.com/1')).toBe(false)
    expect(estAdresseWindy('ftp://www.windy.com/1')).toBe(false)
    expect(estAdresseWindy(undefined)).toBe(false)
  })

  it('cherche dans un rayon de 30 km autour de la position', () => {
    expect(adresseWindy(POSITION)).toBe(
      'https://api.windy.com/webcams/api/v3/webcams?nearby=43.48%2C-1.57%2C30&limit=10&include=images%2Clocation%2Curls',
    )
  })
})

describe('GET /api/webcam', () => {
  it('ne renvoie aucune webcam sans clé Windy, sans appeler Windy', async () => {
    const chercher = vi.fn()
    vi.stubGlobal('fetch', chercher)

    const reponse = await appeler('/api/webcam?latitude=43.48&longitude=-1.57')

    expect(reponse.status).toBe(200)
    expect(await reponse.json()).toEqual({ webcam: null })
    expect(chercher).not.toHaveBeenCalled()
  })

  it('renvoie la webcam la plus proche avec la clé, en cache 5 minutes', async () => {
    vi.stubEnv('WINDY_API_KEY', 'cle-test')
    const chercher = vi.fn(async () => Response.json({ webcams: [camera(7, 43.5)] }))
    vi.stubGlobal('fetch', chercher)

    const reponse = await appeler('/api/webcam?latitude=43.48&longitude=-1.57')

    expect(reponse.headers.get('Cache-Control')).toBe('public, s-maxage=300')
    expect((await reponse.json()).webcam).toMatchObject({ titre: 'Webcam 7', lien: 'https://www.windy.com/webcams/7' })
    expect(chercher).toHaveBeenCalledWith(adresseWindy(POSITION), { headers: { 'x-windy-api-key': 'cle-test' } })
  })

  it('refuse une position invalide', async () => {
    const reponse = await appeler('/api/webcam?latitude=95')

    expect(reponse.status).toBe(400)
    expect(await reponse.json()).toMatchObject({ erreur: MESSAGES_HTTP.invalide })
  })

  it('répond 502 quand Windy est en erreur, sans journaliser la clé', async () => {
    vi.stubEnv('WINDY_API_KEY', 'cle-test')
    vi.stubGlobal('fetch', vi.fn(async () => new Response('non', { status: 401 })))

    const reponse = await appeler('/api/webcam?latitude=43.48&longitude=-1.57')

    expect(reponse.status).toBe(502)
    expect(await reponse.json()).toEqual({ erreur: MESSAGE_WEBCAM })
    expect(console.error).toHaveBeenCalledWith('Windy a répondu 401')
  })
})

describe('GET /api/conditions : webcam', () => {
  const lire = async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ hourly: { time: [] } })))
    const reponse = await conditions.fetch(new Request('https://woovy.test/api/conditions?latitude=43.48&longitude=-1.57'))
    return (await reponse.json()).webcam
  }

  it('dit si une webcam peut être demandée, selon la clé Windy', async () => {
    expect(await lire()).toBe(false)
    vi.stubEnv('WINDY_API_KEY', 'cle-test')
    expect(await lire()).toBe(true)
  })
})
