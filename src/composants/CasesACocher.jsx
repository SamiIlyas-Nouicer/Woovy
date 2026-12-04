import { basculer } from '../ecrans/ma-session/formulaire.js'
import Icone from './Icone.jsx'

/**
 * Groupe de cases à cocher : `libelles` associe chaque code à son texte.
 * Avec `unique`, un seul choix (boutons radio nommés `nom`) : `cochees` contient
 * le code choisi et `onChange` reçoit le nouveau code.
 * Avec `pastilles`, chaque choix est une pastille à toucher ; avec `icones`,
 * elle porte l'icône du même nom que son code.
 */
export default function CasesACocher({ legende, aide, codes, libelles, cochees, onChange, unique = false, nom, pastilles = false, icones = false }) {
  const choisir = (code) => onChange(unique ? code : basculer(cochees, code))

  return (
    <fieldset className={pastilles ? 'pastilles' : 'cases'}>
      <legend>
        {legende}
        {aide && <small>{aide}</small>}
      </legend>
      {codes.map((code) => (
        <label key={code}>
          <input
            type={unique ? 'radio' : 'checkbox'}
            name={nom}
            checked={cochees.includes(code)}
            onChange={() => choisir(code)}
          />
          {icones && <Icone nom={code} taille={18} />}
          {libelles[code]}
        </label>
      ))}
    </fieldset>
  )
}
