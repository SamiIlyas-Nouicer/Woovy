import { useState } from 'react'

/**
 * Partie repliable du formulaire. Elle reste ouverte tant qu'un de ses champs
 * est en erreur, pour que le message soit visible.
 */
export default function Volet({ titre, enErreur = false, children }) {
  const [ouvert, setOuvert] = useState(false)

  return (
    <details className="volet" open={ouvert || enErreur} onToggle={(evenement) => setOuvert(evenement.currentTarget.open)}>
      <summary>{titre}</summary>
      <div className="volet-contenu">{children}</div>
    </details>
  )
}
