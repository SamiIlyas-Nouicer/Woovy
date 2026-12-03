import { useId } from 'react'
import { basculerChoix } from '../saisie.js'

/**
 * Groupe de pastilles à cocher. Avec « unique », un seul choix possible
 * (boutons radio) et la valeur est un code ; sinon c'est une liste de codes.
 */
export default function Cases({ legende, nom, codes, libelles, valeur, unique = false, erreur, onChange }) {
  const id = useId()
  const idErreur = erreur ? `${id}-erreur` : undefined
  const estCoche = (code) => (unique ? valeur === code : valeur.includes(code))
  const choisir = (code) => onChange(unique ? code : basculerChoix(valeur, code))

  return (
    <fieldset className="groupe" aria-describedby={idErreur}>
      <legend>{legende}</legend>
      <div className="pastilles">
        {codes.map((code) => (
          <label key={code} className="pastille">
            <input
              type={unique ? 'radio' : 'checkbox'}
              name={nom}
              value={code}
              checked={estCoche(code)}
              onChange={() => choisir(code)}
            />
            <span>{libelles[code]}</span>
          </label>
        ))}
      </div>
      {erreur && (
        <p id={idErreur} className="champ-erreur">
          {erreur}
        </p>
      )}
    </fieldset>
  )
}
