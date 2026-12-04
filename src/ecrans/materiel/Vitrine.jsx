import { TEXTES } from '../../textes.js'
import Illustration from './Illustration.jsx'
import Marque, { MentionDemo } from './Marque.jsx'
import { carteProduit } from './vitrine.js'

const T = TEXTES.materiel

function Carte({ carte, choisie, onChoix }) {
  return (
    <li>
      <button type="button" className="vitrine-carte" aria-pressed={choisie} onClick={() => onChoix(carte.id)}>
        {carte.image ? (
          <img className="vitrine-photo" src={carte.image} alt="" width="160" height="160" loading="lazy" decoding="async" />
        ) : (
          <Illustration famille={carte.famille} nature={carte.nature} taille={160} />
        )}
        <Marque marque={carte.marque} logo={carte.logo} />
        <strong>{carte.nom}</strong>
        <span className="vitrine-prix">
          {carte.prix}
          {carte.remise !== null && <span className="vitrine-remise">{` −${carte.remise} %`}</span>}
        </span>
        {/* Une seule étiquette par carte (la marque) : la mention de démonstration est un petit texte. */}
        {carte.demonstration && <MentionDemo />}
        <span className="vitrine-note">
          {`${carte.note.moyenne.toLocaleString('fr-FR')} ${T.note_sur} · ${carte.note.nombre.toLocaleString('fr-FR')} ${T.avis}`}
        </span>
      </button>
    </li>
  )
}

/** Les produits en cartes, par groupe : défilement horizontal sur téléphone, grille sur grand écran. */
export default function Vitrine({ groupes, idChoisi, onChoix }) {
  return (
    <section className="vitrine" aria-labelledby="titre-vitrine">
      <div className="titre-avec-badge">
        <h2 id="titre-vitrine">{T.vitrine.titre}</h2>
        <span className="badge">{T.vitrine.selection}</span>
      </div>
      <div className="vitrine-groupes">
      {groupes.map((groupe) => (
        <div key={groupe.cle}>
          <h3 id={`vitrine-${groupe.cle}`}>{T.vitrine[groupe.cle]}</h3>
          <ul className="vitrine-liste" aria-labelledby={`vitrine-${groupe.cle}`}>
            {groupe.produits.map((produit) => (
              <Carte
                key={produit.id}
                carte={carteProduit(produit)}
                choisie={produit.id === idChoisi}
                onChoix={onChoix}
              />
            ))}
          </ul>
        </div>
      ))}
      </div>
    </section>
  )
}
