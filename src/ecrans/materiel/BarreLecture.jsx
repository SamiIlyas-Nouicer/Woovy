import Icone from '../../composants/Icone.jsx'
import { TEXTES, remplir } from '../../textes.js'
import { TAILLES_TEXTE, changerTaille, resumeVocal } from './lecture.js'
import { useLectureVocale } from './useLectureVocale.js'

const L = TEXTES.materiel.lecture

function BoutonTaille({ preferences, onPreferences, sens, symbole, libelle, borne }) {
  return (
    <button
      type="button"
      className="bouton-secondaire"
      disabled={preferences.taille === borne}
      onClick={() => onPreferences({ ...preferences, taille: changerTaille(preferences.taille, sens) })}
    >
      <span aria-hidden="true">{symbole}</span>
      <span className="visuellement-cache">{libelle}</span>
    </button>
  )
}

/** Confort de lecture, en petite barre d'icônes sous la photo : lecture épurée, taille du texte et résumé lu à voix haute. */
export default function BarreLecture({ produit, choix, conseil, preferences, onPreferences }) {
  const voix = useLectureVocale()

  return (
    <div className="materiel-lecture" role="group" aria-label={L.titre}>
      <button
        type="button"
        className="bouton-secondaire"
        aria-pressed={preferences.epuree}
        onClick={() => onPreferences({ ...preferences, epuree: !preferences.epuree })}
      >
        <Icone nom="lecture" taille={18} />
        <span className="visuellement-cache">{L.epuree}</span>
      </button>
      <span className="materiel-lecture-taille">
        <BoutonTaille preferences={preferences} onPreferences={onPreferences} sens={-1} symbole="A−" libelle={L.plus_petit} borne={TAILLES_TEXTE[0]} />
        <span aria-live="polite">{remplir(L.taille, preferences)}</span>
        <BoutonTaille preferences={preferences} onPreferences={onPreferences} sens={1} symbole="A+" libelle={L.plus_grand} borne={TAILLES_TEXTE.at(-1)} />
      </span>
      {voix.disponible && (
        <button
          type="button"
          className="bouton-secondaire"
          onClick={() => (voix.enCours ? voix.arreter() : voix.lire(resumeVocal(produit, choix, conseil)))}
        >
          <Icone nom={voix.enCours ? 'arret' : 'voix'} taille={18} />
          <span className="visuellement-cache">{voix.enCours ? L.arreter : L.ecouter}</span>
        </button>
      )}
    </div>
  )
}
