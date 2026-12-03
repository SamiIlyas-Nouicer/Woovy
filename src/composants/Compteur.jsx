import { useId } from 'react'
import { ajusterCompteur } from '../saisie.js'
import { TEXTES } from '../textes.js'

/** Nombre entier saisi au clavier ou ajusté d'un appui sur « − » ou « + ». */
export default function Compteur({ libelle, nom, valeur, maximum, erreur, onChange }) {
  const id = useId()
  const idErreur = erreur ? `${id}-erreur` : undefined
  const ajuster = (pas) => onChange(ajusterCompteur(valeur, pas, maximum))

  return (
    <div className="compteur">
      <label htmlFor={id}>{libelle}</label>
      <div className="compteur-reglage">
        <button type="button" aria-label={`${TEXTES.session.diminuer} : ${libelle}`} onClick={() => ajuster(-1)}>
          −
        </button>
        <input
          id={id}
          name={nom}
          type="number"
          inputMode="numeric"
          min={0}
          max={maximum}
          step={1}
          value={valeur}
          aria-invalid={erreur ? 'true' : undefined}
          aria-describedby={idErreur}
          onChange={(evenement) => onChange(evenement.target.value)}
        />
        <button type="button" aria-label={`${TEXTES.session.augmenter} : ${libelle}`} onClick={() => ajuster(1)}>
          +
        </button>
      </div>
      {erreur && (
        <p id={idErreur} className="champ-erreur">
          {erreur}
        </p>
      )}
    </div>
  )
}
