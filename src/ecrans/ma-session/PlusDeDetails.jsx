import { useState } from 'react'
import { TEXTES } from '../../textes.js'

/** Reste de la fiche Surfrider, replié par défaut pour garder une saisie de 30 secondes. */
export default function PlusDeDetails({ erreurs, children }) {
  const [ouvert, setOuvert] = useState(false)
  // Un champ en erreur ne doit jamais rester caché dans la partie repliée.
  const enErreur = Object.keys(erreurs).length > 0

  return (
    <details
      className="repli session-details"
      open={ouvert || enErreur}
      onToggle={(evenement) => setOuvert(evenement.currentTarget.open)}
    >
      <summary>{TEXTES.details.titre}</summary>
      <div className="formulaire">{children}</div>
    </details>
  )
}
