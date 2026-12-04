import { TEXTES } from '../../textes.js'
import { carteProduit } from './vitrine.js'

const T = TEXTES.materiel

function Carte({ carte, choisie, premiere, onChoix }) {
  return (
    <li>
      <button type="button" className="vitrine-carte" aria-pressed={choisie} onClick={() => onChoix(carte.id)}>
        <img src={carte.image} alt="" width="160" height="160" loading={premiere ? undefined : 'lazy'} decoding="async" />
        <span className="badge vitrine-marque">{carte.marque}</span>
        <strong>{carte.nom}</strong>
        <span className="vitrine-prix">
          {carte.prix}
          {carte.remise !== null && <span className="vitrine-remise">{` −${carte.remise} %`}</span>}
        </span>
        <span className="vitrine-note">
          {`${carte.note.moyenne.toLocaleString('fr-FR')} ${T.note_sur} · ${carte.note.nombre.toLocaleString('fr-FR')} ${T.avis}`}
        </span>
        <span className="materiel-gabarit">{T.gabarits[carte.gabarit]}</span>
      </button>
    </li>
  )
}

/** Les produits en cartes : défilement horizontal sur téléphone, grille sur grand écran. */
export default function Vitrine({ produits, idChoisi, onChoix }) {
  return (
    <section className="vitrine" aria-labelledby="titre-vitrine">
      <div className="titre-avec-badge">
        <h2 id="titre-vitrine">{T.vitrine.titre}</h2>
        <span className="badge">{T.vitrine.selection}</span>
      </div>
      <ul className="vitrine-liste">
        {produits.map((produit, rang) => (
          <Carte
            key={produit.id}
            carte={carteProduit(produit)}
            choisie={produit.id === idChoisi}
            premiere={rang === 0}
            onChoix={onChoix}
          />
        ))}
      </ul>
    </section>
  )
}
