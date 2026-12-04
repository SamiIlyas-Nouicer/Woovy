import { useState } from 'react'
import { TEXTES, remplir } from '../../textes.js'
import Illustration from './Illustration.jsx'

const V = TEXTES.materiel.vitrine

/** Photo du produit en 480 px, et ses autres photos en vignettes s'il y en a. Seule la première n'est pas différée. */
export default function Galerie({ images, alt, produit }) {
  const [rang, setRang] = useState(0)
  // Pas de photo dans les données : une illustration, jamais une photo inventée.
  if (images.length === 0) {
    return (
      <div className="galerie">
        <Illustration famille={produit.famille} nature={produit.nature} taille={240} />
      </div>
    )
  }

  return (
    <div className="galerie">
      <img src={images[rang]} alt={alt} width="480" height="480" loading={rang === 0 ? undefined : 'lazy'} decoding="async" />
      {images.length > 1 && (
        <ul className="galerie-vignettes" aria-label={V.photos}>
          {images.map((image, position) => (
            <li key={image}>
              <button
                type="button"
                aria-pressed={position === rang}
                aria-label={remplir(V.photo, { rang: position + 1, total: images.length })}
                onClick={() => setRang(position)}
              >
                <img src={image} alt="" width="56" height="56" loading="lazy" decoding="async" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
