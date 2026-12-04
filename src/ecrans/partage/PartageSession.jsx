import { useState } from 'react'
import logo from '../../../package_design/Brandak/logo_woovy_rond.png'
import Icone from '../../composants/Icone.jsx'
import { TEXTES } from '../../textes.js'

const P = TEXTES.partage
const MESSAGES = { repos: '', envoi: '', telechargement: P.telechargee, erreur: P.erreur }

/**
 * Bouton « Partager ma session » : la carte n'est dessinée qu'au clic, et le
 * code de dessin n'est téléchargé qu'à ce moment-là.
 */
export default function PartageSession({ session }) {
  const [etat, setEtat] = useState('repos')

  async function partager() {
    setEtat('envoi')
    try {
      const { chargerLogo, creerCarte, partagerCarte } = await import('./carte.js')
      const blob = await creerCarte(session, { document, logo: await chargerLogo(logo) })
      const issue = await partagerCarte(blob, navigator, document)
      setEtat(issue === 'telechargement' ? 'telechargement' : 'repos')
    } catch {
      setEtat('erreur')
    }
  }

  return (
    <div className="partage">
      <button type="button" className="bouton-secondaire" disabled={etat === 'envoi'} onClick={partager}>
        <Icone nom="partager" taille={18} />
        {P.bouton}
      </button>
      <p role="status" className={etat === 'erreur' ? 'champ-erreur' : 'champ-aide'}>
        {MESSAGES[etat]}
      </p>
    </div>
  )
}
