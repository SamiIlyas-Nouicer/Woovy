import { useId } from 'react'

/**
 * Champ de formulaire : libellé, saisie, aide et message d'erreur reliés pour
 * les lecteurs d'écran.
 */
export default function Champ({ libelle, aide, erreur, suggestions, multiligne = false, ...saisie }) {
  const Saisie = multiligne ? 'textarea' : 'input'
  const id = useId()
  const idAide = aide ? `${id}-aide` : undefined
  const idErreur = erreur ? `${id}-erreur` : undefined
  const idListe = suggestions ? `${id}-liste` : undefined

  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      <Saisie
        id={id}
        list={idListe}
        aria-invalid={erreur ? 'true' : undefined}
        aria-describedby={[idAide, idErreur].filter(Boolean).join(' ') || undefined}
        {...saisie}
      />
      {suggestions && (
        <datalist id={idListe}>
          {suggestions.map((suggestion) => (
            <option key={suggestion} value={suggestion} />
          ))}
        </datalist>
      )}
      {aide && (
        <p id={idAide} className="champ-aide">
          {aide}
        </p>
      )}
      {erreur && (
        <p id={idErreur} className="champ-erreur">
          {erreur}
        </p>
      )}
    </div>
  )
}
