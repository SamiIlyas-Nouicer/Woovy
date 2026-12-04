import { useMemo, useState } from 'react'
import {
  CATALOGUE,
  gabaritDe,
  groupesVitrine,
  plageEau,
  sectionsDe,
  tailleParDefaut,
  trouverProduit,
  varianteParDefaut,
} from '../../partage/produits.js'
import { TEXTES, remplir } from '../textes.js'
import BarreLecture from './materiel/BarreLecture.jsx'
import Galerie from './materiel/Galerie.jsx'
import Marque, { MentionDemo } from './materiel/Marque.jsx'
import { hashDe } from '../navigation.js'
import ConseilNiveau from './materiel/ConseilNiveau.jsx'
import { ecrireNiveau, lireNiveau } from './materiel/conseil.js'
import { ecrirePreferences, lirePreferences, sectionsAffichees } from './materiel/lecture.js'
import { SECTIONS } from './materiel/Sections.jsx'
import { useConseil } from './materiel/useConseil.js'
import Vitrine from './materiel/Vitrine.jsx'
import { imagesDe, produitDeDepart } from './materiel/vitrine.js'

// La vitrine ne dépend que du catalogue : calculée une fois.
const GROUPES = groupesVitrine(CATALOGUE)

const T = TEXTES.materiel

function choixInitial(produit) {
  const variante = varianteParDefaut(produit)
  return { variante, taille: tailleParDefaut(produit.variantes[variante]) }
}

function Fiche({ produit, preferences, onPreferences, niveau, onNiveau }) {
  const [choix, setChoix] = useState(() => choixInitial(produit))
  const conseil = useConseil(produit.id, niveau)
  const texteConseil = conseil.phase === 'pret' ? conseil.donnees?.texte : null
  // Gabarit et sections ne dépendent que du produit : inutile de les recalculer à chaque choix.
  const gabarit = useMemo(() => gabaritDe(produit), [produit])
  const sections = useMemo(() => sectionsDe(produit), [produit])
  const eau = useMemo(() => plageEau(produit), [produit])

  // Changer de couleur remet une taille valable pour cette couleur.
  const choisir = (modif) =>
    setChoix((avant) =>
      modif.variante === undefined
        ? { ...avant, ...modif }
        : { variante: modif.variante, taille: tailleParDefaut(produit.variantes[modif.variante]) },
    )

  const affichees = sectionsAffichees(sections, preferences.epuree)
  const section = (nom) => {
    const Contenu = SECTIONS[nom]
    return (
      <section key={nom} aria-labelledby={`titre-${nom}`}>
        <h3 id={`titre-${nom}`}>{T.sections[nom]}</h3>
        <Contenu produit={produit} choix={choix} onChoix={choisir} epuree={preferences.epuree} niveau={niveau} />
      </section>
    )
  }

  return (
    <article className={`materiel-fiche-produit gabarit-${gabarit}`} style={{ fontSize: `${preferences.taille}%` }}>
      {/* Sur grand écran : photo et outils de lecture à gauche, infos et conseil à droite. */}
      <div className="fiche-haut">
        <div className="fiche-photo">
          {!preferences.epuree && (
            <Galerie
              key={choix.variante}
              images={imagesDe(produit, choix.variante)}
              alt={produit.variantes[choix.variante].libelle}
              produit={produit}
            />
          )}
          <BarreLecture
            produit={produit}
            choix={choix}
            conseil={texteConseil}
            preferences={preferences}
            onPreferences={onPreferences}
          />
        </div>
        <div className="fiche-infos">
          <header>
            <p className="materiel-gabarit">{T.gabarits[gabarit]}</p>
            <h2>{produit.nom}</h2>
            <p className="intro">
              <Marque marque={produit.marque} logo={produit.logo_marque} />
              {` ${produit.note.moyenne.toLocaleString('fr-FR')} ${T.note_sur} (${produit.note.nombre.toLocaleString('fr-FR')} ${T.avis})`}
            </p>
            {produit.demonstration && (
              <p>
                <MentionDemo />
              </p>
            )}
            {!preferences.epuree && (
              <>
                <p>{produit.accroche}</p>
                <p className="materiel-surf">
                  <strong>{`${T.cote_surf} : `}</strong>
                  {produit.usage_surf}
                </p>
              </>
            )}
          </header>
          {affichees.filter((nom) => nom === 'choix').map(section)}
          {eau && (
            <p className="materiel-surf">
              <strong>{`${T.conditions_titre} `}</strong>
              {`${remplir(T.conditions_eau, eau)} `}
              <a href={hashDe('conditions')}>{T.conditions_lien}</a>
            </p>
          )}
          {produit.source && (
            <p>
              <a href={produit.source} rel="noreferrer">
                {T.source}
              </a>
            </p>
          )}
          <ConseilNiveau niveau={niveau} onNiveau={onNiveau} conseil={conseil} />
        </div>
      </div>

      {affichees.filter((nom) => nom !== 'choix').map(section)}
    </article>
  )
}

export default function MonMateriel() {
  const [idProduit, setIdProduit] = useState(() => produitDeDepart(globalThis.location.hash, GROUPES, trouverProduit))
  const produit = trouverProduit(idProduit)
  // Les réglages de lecture valent pour tous les produits et sont retenus sur l'appareil.
  const [preferences, setPreferences] = useState(() => lirePreferences(globalThis.localStorage))
  const changerPreferences = (nouvelles) => {
    setPreferences(nouvelles)
    ecrirePreferences(globalThis.localStorage, nouvelles)
  }
  // Le niveau (Débutant / Expert) vaut aussi pour tous les produits.
  const [niveau, setNiveau] = useState(() => lireNiveau(globalThis.localStorage))
  const changerNiveau = (nouveau) => {
    setNiveau(nouveau)
    ecrireNiveau(globalThis.localStorage, nouveau)
  }

  return (
    <section aria-labelledby="titre-ecran" className="materiel">
      <h1 id="titre-ecran">{T.titre}</h1>
      <p className="intro">{T.intro}</p>

      <Vitrine groupes={GROUPES} idChoisi={idProduit} onChoix={setIdProduit} />

      <Fiche
        key={produit.id}
        produit={produit}
        preferences={preferences}
        onPreferences={changerPreferences}
        niveau={niveau}
        onNiveau={changerNiveau}
      />
    </section>
  )
}
