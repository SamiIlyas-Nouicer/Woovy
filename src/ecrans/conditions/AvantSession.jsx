import Icone from '../../composants/Icone.jsx'
import { hashDe } from '../../navigation.js'
import { TEXTES, remplir } from '../../textes.js'
import { PRODUIT_COMBINAISON, PRODUIT_CREME, SEUIL_PLUIE_MM, SEUIL_UV, bandeHoraire, combinaisonPour, creneauAffiche, formaterHeureMinute, noteEnTexte } from './conseils.js'

const T = TEXTES.conditions

function Heure({ heure, actuelle }) {
  return (
    <li aria-current={actuelle ? 'time' : undefined}>
      <span className="bande-heure">{actuelle ? T.maintenant : heure.heure}</span>
      {heure.note !== null && (
        // Cinq étoiles sur une ligne, remplies en jaune jusqu'à la note (demi-étoiles comprises).
        <span className="bande-etoiles" role="img" aria-label={remplir(T.note, { note: noteEnTexte(heure.note) })} style={{ '--note': heure.note }}>
          ★★★★★
        </span>
      )}
      <span>{`${heure.houle} · ${heure.periode}`}</span>
      <span className="bande-vent">
        {heure.cardinal && (
          // Le vent vient de « direction » : la flèche montre où il va.
          <span className="bande-fleche" style={{ transform: `rotate(${heure.direction + 180}deg)` }}>
            <Icone nom="fleche" taille={14} />
          </span>
        )}
        {heure.vent}
        {heure.cardinal && <span className="visuellement-cache">{` ${heure.cardinal}`}</span>}
      </span>
      {heure.maree && <span>{T[`maree_${heure.maree}`]}</span>}
    </li>
  )
}

/** Avant les mesures : le meilleur créneau et les douze prochaines heures en bande défilante. */
export default function AvantSession({ conditions, spot }) {
  const creneau = creneauAffiche(conditions.heures, spot.orientation)
  return (
    <>
      {creneau && (
        <div className="creneau">
          <strong>{remplir(T.creneau, creneau)}</strong>
          <p className="champ-aide">{T.creneau_aide}</p>
        </div>
      )}
      <section className="bande-horaire" aria-labelledby="titre-bande">
        <h2 id="titre-bande">{T.heure_par_heure}</h2>
        <ol tabIndex={0} aria-labelledby="titre-bande">
          {bandeHoraire(conditions.heures, spot.orientation).map((heure, rang) => (
            <Heure key={heure.cle} heure={heure} actuelle={rang === 0} />
          ))}
        </ol>
      </section>
    </>
  )
}

/** Après les mesures : soleil, UV, combinaison conseillée et alerte « eau après la pluie ». */
export function ApresMesures({ conditions }) {
  const { soleil, pluie_48h_mm: pluie, actuel } = conditions
  const combinaison = combinaisonPour(actuel.eau_c)
  return (
    <div className="conseils">
      {soleil && (
        <p className="conseil">
          {remplir(T.soleil, { lever: formaterHeureMinute(soleil.lever), coucher: formaterHeureMinute(soleil.coucher) })}
        </p>
      )}
      {actuel.uv > SEUIL_UV && (
        <div className="conseil">
          <strong>{remplir(T.uv, { uv: Math.round(actuel.uv) })}</strong>
          <p>{T.uv_rappel}</p>
          <a href={`${hashDe('materiel')}?produit=${PRODUIT_CREME}`}>{T.uv_lien}</a>
        </div>
      )}
      {combinaison && (
        <div className="conseil">
          <strong>{T.combinaison_titre}</strong>
          <p>{T.combinaisons[combinaison]}</p>
          <a href={`${hashDe('materiel')}?produit=${PRODUIT_COMBINAISON}`}>{T.combinaison_lien}</a>
        </div>
      )}
      {pluie > SEUIL_PLUIE_MM && (
        <div className="conseil conseil-alerte" role="note" aria-label={T.pluie_titre}>
          <strong>{T.pluie_titre}</strong>
          <p>{remplir(T.pluie, { mm: Math.round(pluie) })}</p>
          <p className="champ-aide">{T.pluie_seuil}</p>
          <a href={hashDe('eau')}>{T.pluie_bouton}</a>
        </div>
      )}
    </div>
  )
}
