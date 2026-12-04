import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CATALOGUE } from '../../partage/produits.js'
import MonMateriel from './MonMateriel.jsx'
import { SECTIONS } from './materiel/Sections.jsx'

// Fin d'après-midi de décembre, froide et pluvieuse, au bord d'une eau à 13 °C.
const ACTUEL = { heure: '2026-12-04T16:00', air_c: 9, eau_c: 13, vent_noeuds: 22, code_meteo: 61 }
const reponse = (corps, ok = true, status = 200) => ({ ok, status, json: async () => corps })

// Par défaut les conditions n'arrivent jamais : seuls les tests des accessoires les attendent.
beforeEach(() => {
  localStorage.clear()
  // La plupart des tests partent des chaussettes, ouvertes par leur adresse.
  globalThis.location.hash = '#/materiel?produit=chaussettes-rs-100'
  vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const titresDesSections = () => [...document.querySelectorAll('.materiel-fiche-produit h3')].map((titre) => titre.textContent)
const ouvrir = async () => {
  let rendu
  await act(async () => {
    rendu = render(<MonMateriel />)
  })
  return rendu
}
const choisir = (nom) => fireEvent.click(screen.getByRole('radio', { name: nom }))
const voirLeVelo = () => fireEvent.click(screen.getByRole('button', { name: /Vélo gravel SRAM/ }))
const fiche = () => within(document.querySelector('.materiel-fiche-produit'))
const groupe = (nom) => within(screen.getByRole('group', { name: nom }))
const conseil = () => within(screen.getByRole('heading', { name: 'Conseil pour ton niveau' }).closest('section'))

/** Simule POST /api/conseil ; les autres routes (conditions) ne répondent jamais. */
const repondreAuConseil = (repondre) => {
  const appel = vi.fn((url, options) => (url === '/api/conseil' ? repondre(JSON.parse(options.body)) : new Promise(() => {})))
  vi.stubGlobal('fetch', appel)
  return appel
}

describe('Mon matériel : produit vendu par lot', () => {
  it('présente le premier produit avec le gabarit « lot »', () => {
    render(<MonMateriel />)

    expect(screen.getByRole('heading', { level: 2, name: 'Chaussettes de sport hautes rs 100' })).toBeInTheDocument()
    expect(fiche().getByText('L’essentiel, vendu par lot')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Chaussettes de sport hautes rs 100 blanche lot de 3' })).not.toHaveAttribute('loading')
    expect(screen.getByText(/Après la session/)).toBeInTheDocument()
    expect(titresDesSections()).toEqual([
      'Mon choix',
      'Conseil pour ton niveau',
      'Guide des tailles',
      'Points forts',
      'Avis clients',
      'Accessoires pour ton spot',
      'Caractéristiques',
      'Entretien',
      'Seconde Vie et réparabilité',
      'Impact carbone',
      'Tests et garantie',
    ])
  })

  it('propose les couleurs et choisit la première disponible, avec le prix du lot', () => {
    render(<MonMateriel />)

    const couleurs = groupe('Couleur')
    expect(couleurs.getAllByRole('radio')).toHaveLength(4)
    expect(couleurs.getByRole('radio', { name: 'noir (indisponible)' })).not.toBeChecked()
    expect(couleurs.getByRole('radio', { name: 'blanc' })).toBeChecked()
    expect(groupe('Taille').getByRole('radio', { name: '35/38' })).toBeChecked()
    expect(fiche().getByText(/^3,79\s€$/)).toBeInTheDocument()
    expect(screen.getByText(/^Lot de 3 · 1,27\s€ l’unité$/)).toBeInTheDocument()
    expect(screen.getByText('En stock en ligne')).toBeInTheDocument()
  })

  it('met à jour le prix et la taille quand la couleur change', () => {
    render(<MonMateriel />)
    choisir('43/46 (indisponible)')
    expect(screen.getByText('Indisponible en ligne')).toBeInTheDocument()

    const imageAvant = document.querySelector('.galerie > img').getAttribute('src')

    choisir('blanc ultra')

    expect(screen.getByRole('img', { name: 'Chaussettes de sport hautes lot de 3, RS 100 blanc' })).not.toHaveAttribute('src', imageAvant)

    expect(screen.getByText(/^3,99\s€$/)).toBeInTheDocument()
    expect(groupe('Taille').getByRole('radio', { name: '35/38' })).toBeChecked()
    expect(screen.getByText('En stock en ligne')).toBeInTheDocument()
  })

  it('détaille l’impact carbone et la garantie', () => {
    render(<MonMateriel />)

    const impact = within(screen.getByRole('heading', { name: 'Impact carbone' }).closest('section'))
    expect(impact.getByText('1,45 kg CO₂e')).toBeInTheDocument()
    expect(impact.getByText('Utilisation').nextElementSibling).toHaveTextContent('0,44 kg CO₂e')
    expect(screen.getByText('Garantie : 1 an(s)')).toBeInTheDocument()
  })
})

describe('Mon matériel : produit technique', () => {
  it('change de gabarit, de sections et de discours pour l’autre produit', () => {
    render(<MonMateriel />)

    voirLeVelo()

    expect(screen.getByRole('heading', { level: 2, name: 'Vélo gravel SRAM Apex 1x12v, GRVL AF Beige' })).toBeInTheDocument()
    expect(fiche().getByText('Fiche technique')).toBeInTheDocument()
    expect(screen.getByText(/Pour rejoindre le spot sans voiture/)).toBeInTheDocument()
    expect(titresDesSections()).toEqual([
      'Mon choix',
      'Conseil pour ton niveau',
      'Guide des tailles',
      'Composants et géométrie',
      'Caractéristiques',
      'Points forts',
      'Avis clients',
      'Disponibilité en magasin et à l’atelier',
      'Accessoires pour ton spot',
      'Entretien',
      'Seconde Vie et réparabilité',
      'Tests et garantie',
    ])
    expect(screen.queryByRole('group', { name: 'Couleur' })).not.toBeInTheDocument()
  })

  it('affiche la remise, les composants repliés et la notice', () => {
    render(<MonMateriel />)
    voirLeVelo()

    expect(fiche().getByText(/^1\s149,99\s€$/).parentElement).toHaveTextContent(/−15 % \(au lieu de 1\s349,99\s€\)/)
    expect(screen.queryByText(/^Lot de/)).not.toBeInTheDocument()
    const composants = screen.getByRole('heading', { name: 'Composants et géométrie' }).closest('section')
    expect(composants.querySelectorAll('details')).toHaveLength(14)
    expect(within(composants).getByText('FOURCHE CARBONE')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Notice du produit (PDF)' })).toHaveAttribute('href', expect.stringContaining('.pdf'))
    expect(screen.getByText(/Rangement : Stocker le vélo/)).toBeInTheDocument()
    expect(screen.getByText(/Garantie : 2 an\(s\)\. Garantie à vie pour le cadre/)).toBeInTheDocument()
  })

  it('montre la disponibilité par taille et repère la taille choisie', () => {
    render(<MonMateriel />)
    voirLeVelo()

    const lignes = within(screen.getByRole('table')).getAllByRole('row').slice(1)
    expect(lignes).toHaveLength(6)
    expect(lignes[0]).toHaveAttribute('aria-current', 'true')

    choisir('L')

    const ligneL = within(screen.getByRole('table')).getByRole('row', { name: /^L / })
    expect(ligneL).toHaveAttribute('aria-current', 'true')
    expect(ligneL).toHaveTextContent('18')
    expect(lignes[0]).not.toHaveAttribute('aria-current')
  })

  it('renvoie vers la fiche du produit sur decathlon.fr', () => {
    render(<MonMateriel />)

    expect(screen.getByRole('link', { name: 'Voir le produit sur decathlon.fr' })).toHaveAttribute(
      'href',
      expect.stringMatching(/^https:\/\/www\.decathlon\.fr\/p\//),
    )
  })
})

describe('Mon matériel : guide des tailles', () => {
  const mesurer = (libelle, valeur) => fireEvent.change(screen.getByLabelText(libelle), { target: { value: valeur } })

  it('donne la pointure des chaussettes et la reporte dans « Mon choix »', () => {
    render(<MonMateriel />)

    expect(screen.getByText('D’après la fiche Decathlon : de 35 à 46.')).toBeInTheDocument()
    mesurer('Ta pointure', '41')

    expect(screen.getByText('Taille conseillée : 39/42')).toBeInTheDocument()
    expect(screen.getByText('Disponible dans 5 magasin(s) pour l’essayer.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Choisir la taille 39/42' }))

    expect(groupe('Taille').getByRole('radio', { name: '39/42' })).toBeChecked()
    expect(screen.getByText('C’est déjà la taille choisie dans « Mon choix ».')).toBeInTheDocument()
  })

  it('signale une taille conseillée en rupture pour la couleur choisie', () => {
    render(<MonMateriel />)
    mesurer('Ta pointure', '44')

    expect(screen.getByText('Taille conseillée : 43/46')).toBeInTheDocument()
    expect(screen.getByText('Indisponible en ligne')).toBeInTheDocument()
    expect(screen.getByText('Disponible dans 1 magasin(s) pour l’essayer.')).toBeInTheDocument()
  })

  it('le dit quand aucune taille ne correspond', () => {
    render(<MonMateriel />)
    mesurer('Ta pointure', '52')

    expect(screen.getByText('Aucune taille de ce produit ne te correspond. Demande conseil en magasin.')).toBeInTheDocument()
  })

  it('lit les plages en cm du vélo et conseille la plus petite entre deux tailles', () => {
    render(<MonMateriel />)
    voirLeVelo()

    expect(screen.getByText(/« Si vous êtes entre 2 tailles, en prenant la plus petite/)).toBeInTheDocument()
    mesurer('Ta taille (en cm)', '165')
    expect(screen.getByText('Taille conseillée : XS')).toBeInTheDocument()
    expect(screen.getByText('Tu es entre XS et S : on te conseille la plus petite.')).toBeInTheDocument()

    mesurer('Ta taille (en cm)', '183')
    fireEvent.click(screen.getByRole('button', { name: 'Choisir la taille L' }))
    expect(within(screen.getByRole('table')).getByRole('row', { name: /^L / })).toHaveAttribute('aria-current', 'true')
  })
})

describe('Mon matériel : accessoires pour le spot', () => {
  beforeEach(() => {
    fetch.mockResolvedValue(reponse({ actuel: ACTUEL, heures: [] }))
  })

  const accessoires = () => within(screen.getByRole('heading', { name: 'Accessoires pour ton spot' }).closest('section'))

  it('adapte les accessoires du vélo aux conditions du spot retenu', async () => {
    render(<MonMateriel />)
    voirLeVelo()

    expect(await accessoires().findByText('Garde-boue')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/^\/api\/conditions\?latitude=/), { method: 'GET' })
    expect(accessoires().getByText(/Le vélo supporte 110 kg au maximum/)).toBeInTheDocument()
    expect(accessoires().getByText('Éclairage livré avec le vélo')).toBeInTheDocument()
    expect(accessoires().getByText(/Le soleil se couche vers 17 h : installe-le/)).toBeInTheDocument()
    expect(accessoires().getByText(/Il fait 9 °C et le vent souffle à 22 nœuds/)).toBeInTheDocument()
    expect(accessoires().getByText('Lubrifiant anti-corrosion')).toBeInTheDocument()
  })

  it('conseille chaussons et poncho avec les chaussettes quand l’eau est froide', async () => {
    render(<MonMateriel />)

    expect(await accessoires().findByText(/L’eau est à 13 °C : chaussons/)).toBeInTheDocument()
    expect(accessoires().getByText('Poncho de bain')).toBeInTheDocument()
    expect(accessoires().queryByText('Antivol')).not.toBeInTheDocument()
  })

  it('garde l’essentiel quand le spot n’a pas de mesure du moment', async () => {
    fetch.mockResolvedValue(reponse({ actuel: null, heures: [] }))
    render(<MonMateriel />)

    expect(await accessoires().findByText(/Conditions indisponibles/)).toBeInTheDocument()
    expect(accessoires().getByText('Sac étanche')).toBeInTheDocument()
  })

  it('garde l’essentiel quand les conditions sont indisponibles, et suit le spot choisi', async () => {
    fetch.mockResolvedValue(reponse({ erreur: 'Indisponible.' }, false, 502))
    render(<MonMateriel />)

    expect(await accessoires().findByText(/Conditions indisponibles/)).toBeInTheDocument()
    expect(accessoires().getByText('Sac étanche')).toBeInTheDocument()
    expect(accessoires().queryByText('Poncho de bain')).not.toBeInTheDocument()

    fireEvent.change(accessoires().getByLabelText('Spot'), { target: { value: '1' } })
    expect(fetch).toHaveBeenCalledTimes(2)
    expect(await accessoires().findByText(/Conditions indisponibles/)).toBeInTheDocument()
  })
})

describe('Mon matériel : Seconde Vie et réparabilité', () => {
  const secondeVie = () => within(screen.getByRole('heading', { name: 'Seconde Vie et réparabilité' }).closest('section'))

  it('calcule l’indice des chaussettes et leur poids carbone par année', () => {
    render(<MonMateriel />)

    expect(secondeVie().getByText('Indice de durabilité Woovy : 2 critères sur 5')).toBeInTheDocument()
    expect(secondeVie().getByText(/pas l’indice officiel/)).toBeInTheDocument()
    expect(secondeVie().getByText('Gardé 3 an(s) : 0,5 kg CO₂e par an')).toBeInTheDocument()
    expect(secondeVie().getByText('Ne dépasse pas 40 °C au lavage, comme l’indique l’étiquette.')).toBeInTheDocument()
  })

  it('donne au vélo tous les critères et ses gestes d’entretien', () => {
    render(<MonMateriel />)
    voirLeVelo()

    expect(secondeVie().getByText('Indice de durabilité Woovy : 5 critères sur 5')).toBeInTheDocument()
    expect(secondeVie().getByText('Rince à l’eau douce après chaque sortie en bord de mer.')).toBeInTheDocument()
    expect(secondeVie().getByText(/Ne pas dépasser le poids maximal/)).toBeInTheDocument()
    expect(secondeVie().queryByText(/kg CO₂e par an/)).not.toBeInTheDocument()
  })

  it('indique « Non » dans le tableau magasins pour une taille indisponible en ligne', () => {
    const Magasins = SECTIONS.magasins
    const produit = {
      variantes: [
        {
          tailles: [
            { taille: 'S', disponible: true, magasins: 5 },
            { taille: 'XL', disponible: false, magasins: 2 },
          ],
        },
      ],
    }

    render(<Magasins produit={produit} choix={{ variante: 0, taille: 'S' }} />)

    expect(within(screen.getByRole('row', { name: /^XL / })).getByText('Non')).toBeInTheDocument()
  })
})

describe('Mon matériel : confort de lecture', () => {
  const barre = () => within(screen.getByRole('group', { name: 'Confort de lecture' }))

  it('passe en lecture épurée et le retient pour la prochaine visite', () => {
    const { unmount } = render(<MonMateriel />)
    const epuree = barre().getByRole('button', { name: 'Lecture épurée' })
    expect(epuree).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(epuree)

    expect(epuree).toHaveAttribute('aria-pressed', 'true')
    expect(titresDesSections()).toEqual(['Mon choix', 'Conseil pour ton niveau', 'Guide des tailles', 'Points forts'])
    expect(document.querySelector('.galerie')).toBeNull()
    expect(screen.queryByText(/Après la session/)).not.toBeInTheDocument()

    unmount()
    render(<MonMateriel />)
    expect(barre().getByRole('button', { name: 'Lecture épurée' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('ne garde que trois points forts en lecture épurée, pour chaque produit', () => {
    render(<MonMateriel />)
    fireEvent.click(barre().getByRole('button', { name: 'Lecture épurée' }))
    voirLeVelo()

    const atouts = screen.getByRole('heading', { name: 'Points forts' }).closest('section')
    expect(within(atouts).getAllByRole('listitem')).toHaveLength(3)
  })

  it('agrandit et réduit le texte entre 100 et 150 %', () => {
    render(<MonMateriel />)
    const reduire = barre().getByRole('button', { name: 'Réduire le texte' })
    const agrandir = barre().getByRole('button', { name: 'Agrandir le texte' })
    const fiche = screen.getByRole('article')
    expect(reduire).toBeDisabled()

    fireEvent.click(agrandir)
    fireEvent.click(agrandir)

    expect(barre().getByText('Texte à 150 %')).toBeInTheDocument()
    expect(fiche.style.fontSize).toBe('150%')
    expect(agrandir).toBeDisabled()
    fireEvent.click(reduire)
    expect(fiche.style.fontSize).toBe('125%')
  })

  it('n’affiche pas la lecture à voix haute sans synthèse vocale', () => {
    render(<MonMateriel />)

    expect(barre().queryByRole('button', { name: 'Écouter le résumé' })).not.toBeInTheDocument()
  })

  describe('avec la synthèse vocale du navigateur', () => {
    let enonces
    beforeEach(() => {
      enonces = []
      vi.stubGlobal('speechSynthesis', { speak: vi.fn((enonce) => enonces.push(enonce)), cancel: vi.fn() })
      vi.stubGlobal(
        'SpeechSynthesisUtterance',
        class {
          constructor(texte) {
            this.text = texte
          }
        },
      )
    })

    it('lit le résumé en français, puis s’arrête à la demande', () => {
      render(<MonMateriel />)

      fireEvent.click(barre().getByRole('button', { name: 'Écouter le résumé' }))

      expect(enonces).toHaveLength(1)
      expect(enonces[0].lang).toBe('fr-FR')
      expect(enonces[0].text).toMatch(/^Chaussettes de sport hautes rs 100, de DECATHLON\. Prix : .* en taille 35\/38\./)
      fireEvent.click(barre().getByRole('button', { name: 'Arrêter la lecture' }))
      expect(speechSynthesis.cancel).toHaveBeenCalled()
      expect(barre().getByRole('button', { name: 'Écouter le résumé' })).toBeInTheDocument()
    })

    it('revient au bouton « Écouter » à la fin ou en cas d’erreur, et se tait quand on quitte la page', () => {
      const { unmount } = render(<MonMateriel />)
      const ecouter = () => fireEvent.click(barre().getByRole('button', { name: 'Écouter le résumé' }))

      ecouter()
      act(() => enonces[0].onend())
      ecouter()
      act(() => enonces[1].onerror())
      expect(barre().getByRole('button', { name: 'Écouter le résumé' })).toBeInTheDocument()

      speechSynthesis.cancel.mockClear()
      unmount()
      expect(speechSynthesis.cancel).toHaveBeenCalledTimes(1)
    })

    it('lit aussi le conseil du niveau choisi', async () => {
      localStorage.setItem('woovy-niveau', 'expert')
      repondreAuConseil(() => Promise.resolve(reponse({ texte: 'Vise la taille au-dessus.', source: 'regles', en_cache: false })))
      render(<MonMateriel />)
      await conseil().findByText('Vise la taille au-dessus.')

      fireEvent.click(barre().getByRole('button', { name: 'Écouter le résumé' }))

      expect(enonces[0].text).toMatch(/Conseil pour ton niveau : Vise la taille au-dessus\.$/)
    })
  })
})

describe('Mon matériel : conseil selon le niveau', () => {
  it('invite à choisir un niveau, sans rien demander à l’API', () => {
    render(<MonMateriel />)

    expect(conseil().getByRole('radio', { name: 'Débutant' })).not.toBeChecked()
    expect(conseil().getByRole('radio', { name: 'Expert' })).not.toBeChecked()
    expect(conseil().getByText(/^Choisis ton niveau/)).toBeInTheDocument()
    expect(fetch).not.toHaveBeenCalledWith('/api/conseil', expect.anything())
  })

  it('affiche l’état de chargement puis le conseil rédigé par l’IA', async () => {
    let repondre
    const appel = repondreAuConseil(() => new Promise((resoudre) => (repondre = resoudre)))
    render(<MonMateriel />)

    fireEvent.click(conseil().getByRole('radio', { name: 'Débutant' }))

    expect(conseil().getByRole('status')).toHaveTextContent('Chargement…')
    expect(appel).toHaveBeenCalledWith('/api/conseil', expect.objectContaining({ method: 'POST' }))
    expect(JSON.parse(appel.mock.calls.at(-1)[1].body)).toEqual({ produit_id: CATALOGUE[0].id, niveau: 'debutant' })

    await act(async () => repondre(reponse({ texte: 'Enfile-les après la session.', source: 'ia', en_cache: true })))

    expect(conseil().getByText('Enfile-les après la session.')).toBeInTheDocument()
    expect(conseil().getByText('Conseil rédigé par l’IA')).toBeInTheDocument()
    expect(conseil().queryByRole('status')).not.toBeInTheDocument()
  })

  it('affiche le conseil du moteur de règles et retient le niveau pour tous les produits', async () => {
    const appel = repondreAuConseil((corps) =>
      Promise.resolve(reponse({ texte: `Conseil expert pour ${corps.produit_id}.`, source: 'regles', en_cache: false })),
    )
    const { unmount } = render(<MonMateriel />)

    fireEvent.click(conseil().getByRole('radio', { name: 'Expert' }))

    expect(await conseil().findByText(`Conseil expert pour ${CATALOGUE[0].id}.`)).toBeInTheDocument()
    expect(conseil().getByText('Conseil du moteur de règles')).toBeInTheDocument()
    expect(localStorage.getItem('woovy-niveau')).toBe('expert')

    voirLeVelo()
    expect(await conseil().findByText(`Conseil expert pour ${CATALOGUE[1].id}.`)).toBeInTheDocument()

    unmount()
    appel.mockClear()
    render(<MonMateriel />)
    expect(conseil().getByRole('radio', { name: 'Expert' })).toBeChecked()
    expect(await conseil().findByText(`Conseil expert pour ${CATALOGUE[0].id}.`)).toBeInTheDocument()
    expect(appel.mock.calls.filter(([url]) => url === '/api/conseil')).toHaveLength(1)
  })

  it('signale une erreur et permet de réessayer', async () => {
    const reponses = [
      reponse({ erreur: 'Un souci est survenu. Réessaie dans un instant.' }, false, 500),
      reponse({ texte: 'Deuxième essai réussi.', source: 'ia', en_cache: false }),
    ]
    repondreAuConseil(() => Promise.resolve(reponses.shift()))
    render(<MonMateriel />)

    fireEvent.click(conseil().getByRole('radio', { name: 'Débutant' }))

    expect(await conseil().findByRole('alert')).toHaveTextContent('Un souci est survenu. Réessaie dans un instant.')
    expect(conseil().queryByText(/^Conseil (rédigé|du moteur)/)).not.toBeInTheDocument()

    fireEvent.click(conseil().getByRole('button', { name: 'Réessayer' }))

    expect(await conseil().findByText('Deuxième essai réussi.')).toBeInTheDocument()
    expect(conseil().queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('Mon matériel : avis clients', () => {
  const avis = () => within(screen.getByRole('heading', { name: 'Avis clients' }).closest('section'))
  const ordre = () => within(avis().getByRole('list', { name: 'Avis classés' })).getAllByRole('listitem')
  const choisirTri = (nom) => fireEvent.click(avis().getByRole('radio', { name: nom }))

  it('signale des avis de démonstration et les thèmes qui reviennent', () => {
    render(<MonMateriel />)

    expect(avis().getByText(/^Avis de démonstration, rédigés par l’équipe Woovy/)).toBeInTheDocument()
    expect(avis().getByRole('heading', { level: 4, name: 'Ce qui revient le plus' })).toBeInTheDocument()
    expect(avis().getByText('Bord de mer (4)')).toBeInTheDocument()
    expect(ordre()).toHaveLength(6)
  })

  it('montre les plus récents sans niveau choisi, et invite à choisir un niveau', () => {
    render(<MonMateriel />)

    expect(avis().getByRole('radio', { name: 'Pour mon niveau' })).toBeDisabled()
    expect(avis().getByRole('radio', { name: 'Plus récents' })).toBeChecked()
    expect(avis().getByText(/^Choisis ton niveau dans « Conseil pour ton niveau »/)).toBeInTheDocument()
    expect(ordre()[0]).toHaveTextContent('Tige haute appréciable')
    expect(ordre()[0]).toHaveTextContent('4 sur 5 · Surfeur confirmé · 28 novembre 2026')
    expect(avis().queryByText(/^Pourquoi ici/)).not.toBeInTheDocument()
  })

  it('remonte les avis utiles au niveau choisi, avec la raison', () => {
    localStorage.setItem('woovy-niveau', 'debutant')
    render(<MonMateriel />)

    expect(avis().getByRole('radio', { name: 'Pour mon niveau' })).toBeChecked()
    expect(ordre()[0]).toHaveTextContent('Je débute le surf')
    expect(ordre()[0]).toHaveTextContent(
      'Pourquoi ici : parle de la prise en main, parle de la taille, parle du confort, auteur de ton niveau, vécu en bord de mer, avis récent.',
    )

    fireEvent.click(conseil().getByRole('radio', { name: 'Expert' }))

    expect(ordre()[0]).toHaveTextContent('Tige haute appréciable')
    expect(ordre()[0]).toHaveTextContent('Pourquoi ici : détails techniques, parle de la solidité')
  })

  it('trie par note basse puis revient au tri par niveau', () => {
    localStorage.setItem('woovy-niveau', 'expert')
    render(<MonMateriel />)

    choisirTri('Notes basses d’abord')
    expect(ordre()[0]).toHaveTextContent('Le sable se coince')
    expect(avis().queryByText(/^Pourquoi ici/)).not.toBeInTheDocument()

    choisirTri('Pour mon niveau')
    expect(ordre()[0]).toHaveTextContent('Tige haute appréciable')
  })

  it('n’apparaît pas en lecture épurée', () => {
    render(<MonMateriel />)
    fireEvent.click(screen.getByRole('button', { name: 'Lecture épurée' }))

    expect(screen.queryByRole('heading', { name: 'Avis clients' })).not.toBeInTheDocument()
  })
})

describe('Mon matériel : vitrine et galerie', () => {
  it('montre une carte par produit, en deux groupes : pour surfer, puis pour aller au spot', async () => {
    await ouvrir()

    const vitrine = within(screen.getByRole('heading', { level: 2, name: 'Les produits' }).closest('section'))
    expect(vitrine.getByText('Sélection Decathlon')).toBeInTheDocument()
    expect(vitrine.getAllByRole('heading', { level: 3 }).map((titre) => titre.textContent)).toEqual(['Pour surfer', 'Pour aller au spot'])
    const surf = within(vitrine.getByRole('list', { name: 'Pour surfer' })).getAllByRole('button')
    const spot = within(vitrine.getByRole('list', { name: 'Pour aller au spot' })).getAllByRole('button')
    expect(surf.map((carte) => carte.querySelector('strong').textContent)).toEqual([
      'Combinaison de surf néoprène 4/3 mm, Démo Océan',
      'Crème solaire minérale pour l\'océan SPF 30, Démo Océan',
    ])
    expect(spot).toHaveLength(2)
    expect(spot[0]).toHaveAttribute('aria-pressed', 'true')
    expect(spot[0]).toHaveTextContent('Chaussettes de sport hautes rs 100')
    expect(spot[0]).toHaveTextContent('4,76 sur 5')
    expect(spot[1]).toHaveTextContent('−15 %')
    // Une seule étiquette par carte : la marque. Le gabarit se lit dans la fiche.
    expect(vitrine.queryByText('Fiche technique')).not.toBeInTheDocument()
    expect(vitrine.queryByText('L’essentiel, vendu par lot')).not.toBeInTheDocument()
    expect(fiche().getByText('L’essentiel, vendu par lot')).toBeInTheDocument()
    expect(spot[1].querySelector('.vitrine-photo')).toHaveAttribute('loading', 'lazy')
    expect(screen.queryByRole('group', { name: 'Produit présenté' })).not.toBeInTheDocument()
  })

  it('dessine une illustration différente selon la famille du produit', () => {
    render(<MonMateriel />)
    const [combinaison, creme] = within(screen.getByRole('list', { name: 'Pour surfer' })).getAllByRole('button')
    const traces = (carte) => [...carte.querySelectorAll('.illustration path')].map((trace) => trace.getAttribute('d')).join(' ')

    expect(traces(combinaison)).not.toBe(traces(creme))
    expect(combinaison.querySelectorAll('.illustration-accent')).toHaveLength(2)
    expect(creme.querySelector('.illustration-fond')).toBeInTheDocument()
    expect(within(creme).getByRole('img', { name: 'Illustration : crème solaire' })).toBeInTheDocument()
  })

  it('signale les produits de démonstration et les illustre sans photo', async () => {
    await ouvrir()
    const [combinaison] = within(screen.getByRole('list', { name: 'Pour surfer' })).getAllByRole('button')

    expect(combinaison).toHaveTextContent(/DÉMO OCÉAN.*119,99\s€ −20 %.*Produit et avis de démonstration/)
    expect(within(combinaison).getByRole('img', { name: 'Illustration : combinaison de surf' })).toBeInTheDocument()
    expect(combinaison.querySelector('img')).toBeNull()
    expect(within(screen.getByRole('list', { name: 'Pour aller au spot' })).queryByText('Produit et avis de démonstration')).not.toBeInTheDocument()
    expect(fiche().queryByText('Produit et avis de démonstration')).not.toBeInTheDocument()
  })

  it('affiche le logo de marque fourni par les données, et un badge texte sinon', async () => {
    await ouvrir()

    for (const logo of screen.getAllByRole('img', { name: 'DECATHLON' })) {
      expect(logo.getAttribute('src')).toMatch(/^https:\/\/contents\.mediadecathlon\.com\//)
      expect(logo).toHaveAttribute('height', '20')
    }
    expect(screen.getAllByRole('img', { name: 'DECATHLON' })).toHaveLength(2)
    expect(screen.getByRole('img', { name: 'VAN RYSEL' })).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'DÉMO OCÉAN' })).not.toBeInTheDocument()
    expect(screen.getAllByText('DÉMO OCÉAN').every((badge) => badge.classList.contains('badge'))).toBe(true)
  })

  it('ouvre d’abord le premier produit pour surfer, avec ses conditions et sans lien decathlon.fr', async () => {
    globalThis.location.hash = '#/materiel'
    await ouvrir()

    expect(fiche().getByRole('heading', { level: 2, name: 'Combinaison de surf néoprène 4/3 mm, Démo Océan' })).toBeInTheDocument()
    expect(fiche().getByText('Produit et avis de démonstration')).toBeInTheDocument()
    expect(fiche().getByRole('img', { name: 'Illustration : combinaison de surf' })).toBeInTheDocument()
    expect(fiche().getByText(/Pour quelles conditions \?/).closest('p')).toHaveTextContent('Eau de 11 à 15 °C.')
    expect(fiche().getByRole('link', { name: 'Voir les conditions de ton spot' })).toHaveAttribute('href', '#/conditions')
    expect(fiche().queryByRole('link', { name: 'Voir le produit sur decathlon.fr' })).not.toBeInTheDocument()
    expect(screen.getByText(/Avis de démonstration, rédigés par l’équipe Woovy/)).toBeInTheDocument()
  })

  it('ouvre le produit demandé par l’adresse, et ignore une demande inconnue', async () => {
    globalThis.location.hash = '#/materiel?produit=creme-solaire-demo'
    const { unmount } = await ouvrir()
    expect(fiche().getByRole('heading', { level: 2 })).toHaveTextContent('Crème solaire minérale')
    expect(fiche().queryByText(/Pour quelles conditions/)).not.toBeInTheDocument()
    unmount()

    globalThis.location.hash = '#/materiel?produit=inconnu'
    await ouvrir()
    expect(fiche().getByRole('heading', { level: 2 })).toHaveTextContent('Combinaison de surf')
  })

  it('ouvre la fiche sous la vitrine d’un clic, sans changer de page', async () => {
    await ouvrir()

    voirLeVelo()

    expect(screen.getByRole('button', { name: /Vélo gravel SRAM/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Chaussettes de sport/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('link', { name: 'Voir le produit sur decathlon.fr' })).toHaveAttribute('href', expect.stringContaining('decathlon.fr/p/velo-gravel'))
  })

  it('fait défiler les photos du produit, la première sans chargement différé', () => {
    render(<MonMateriel />)
    const photos = within(screen.getByRole('list', { name: 'Photos du produit' }))
    const grande = () => document.querySelector('.galerie > img')
    const premiere = grande().getAttribute('src')
    expect(photos.getByRole('button', { name: 'Photo 1 sur 4' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(photos.getByRole('button', { name: 'Photo 2 sur 4' }))

    expect(grande().getAttribute('src')).not.toBe(premiere)
    expect(grande()).toHaveAttribute('loading', 'lazy')
    expect(grande()).toHaveAttribute('width', '480')
    expect(photos.getByRole('button', { name: 'Photo 2 sur 4' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('range les outils de lecture en icônes sous la photo, et le conseil dans la colonne des infos', () => {
    const { container } = render(<MonMateriel />)

    const barre = container.querySelector('.fiche-photo [role="group"]')
    expect(barre).toHaveAccessibleName('Confort de lecture')
    expect(within(barre).getByRole('button', { name: 'Lecture épurée' }).querySelector('svg')).toBeInTheDocument()
    expect(within(container.querySelector('.fiche-infos')).getByRole('heading', { name: 'Conseil pour ton niveau' })).toBeInTheDocument()
  })
})
