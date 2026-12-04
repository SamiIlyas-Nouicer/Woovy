import { useState } from 'react'
import { MAX_RECIT } from '../../../partage/session.js'
import { appelerApi } from '../../client-api.js'
import Champ from '../../composants/Champ.jsx'
import { TEXTES } from '../../textes.js'
import { messageResultat } from './raconte.js'
import './RaconteSession.css'

const R = TEXTES.raconte

/**
 * Bloc « Raconte ta session » : le récit part à POST /api/saisie, et les champs
 * reconnus sont confiés à preremplir. Rien n'est enregistré ici.
 * @param {{ preremplir: (champs: object) => string[] }} props
 */
export default function RaconteSession({ preremplir }) {
  const [recit, setRecit] = useState('')
  const [envoi, setEnvoi] = useState(false)
  const [resultat, setResultat] = useState({ texte: '', erreur: false })

  async function remplirPourMoi() {
    setEnvoi(true)
    setResultat({ texte: '', erreur: false })
    try {
      const { champs, source } = await appelerApi('/api/saisie', { methode: 'POST', corps: { texte: recit } })
      setResultat({ texte: messageResultat(preremplir(champs), source), erreur: false })
    } catch {
      setResultat({ texte: R.erreur, erreur: true })
    } finally {
      setEnvoi(false)
    }
  }

  return (
    <section className="raconte" aria-labelledby="titre-raconte">
      <h2 id="titre-raconte">{R.titre}</h2>
      <p className="intro">{R.intro}</p>
      {/* Pas de <form> : le bloc vit dans le formulaire de la session. */}
      <div>
        <Champ
          libelle={R.libelle}
          aide={R.astuce}
          multiligne
          name="recit"
          rows={3}
          maxLength={MAX_RECIT}
          placeholder={R.exemple}
          value={recit}
          onChange={(evenement) => setRecit(evenement.target.value)}
        />
        <button type="button" className="bouton" disabled={envoi || recit.trim() === ''} onClick={remplirPourMoi}>
          {envoi ? R.envoi : R.bouton}
        </button>
      </div>
      <p className="raconte-confidentialite">{R.confidentialite}</p>
      <p role="status" className={resultat.erreur ? 'raconte-resultat raconte-erreur' : 'raconte-resultat'}>
        {resultat.texte}
      </p>
    </section>
  )
}
