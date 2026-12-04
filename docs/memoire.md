# Suivi mémoire – Défi Red Bull (< 300 Mo)

Ce document recense les mesures de poids du build et d'empreinte mémoire de
**Woovy**, face à la limite de **300 Mo** fixée par le défi Red Bull.

> Règle de rigueur : aucun chiffre n'est inventé. Les tailles de bundles sont
> mesurées directement sur `npm run build` ; la colonne « Mémoire mesurée en ligne » reprend le tas JavaScript réservé
> relevé sur le site déployé (section 1 bis). Ce n'est pas la valeur du
> gestionnaire de tâches Chrome (`Maj+Échap`), qui n'a pas été relevée.

---

## 1. Empreinte du build de production (`npm run build`)

- **Date du relevé** : 4 décembre 2026 (03h20, commit `524f7e0` après ajout des niveaux 2 et 3 de *Mon matériel*)
- **Dépendances runtime** : 4 (`react`, `react-dom`, `leaflet` chargé en lazy, `@supabase/supabase-js` serveur uniquement)
- **Socle initial chargé au démarrage** :
  - `index.html` : 0,70 Ko (0,42 Ko gzip)
  - `index.css` : 13,61 Ko (2,92 Ko gzip)
  - `index.js` : 234,51 Ko (75,24 Ko gzip)
  - **Total initial** : **248,82 Ko brut / 78,58 Ko gzip**

### Détail par écran (découpage `React.lazy`)

| Écran | Chunk(s) chargé(s) à la demande | Taille brute | Taille gzip | Mémoire mesurée en ligne (tas JS réservé) | Part des 300 Mo |
|---|---|---:|---:|---:|---:|
| Ma session | `MaSession.js` + `formulaire.js` | 11,96 Ko | 4,82 Ko | 4,6 Mo | 1,5 % |
| Espace Surfrider | `EspaceSurfrider.js` + `GraphiqueExposition.js` + `CarteSpots.js` + `CarteSpots.css` | 172,75 Ko | 53,05 Ko | 6,0 Mo | 2,0 % |
| Conditions | `Conditions.js` + `charger.js` | 4,47 Ko | 2,11 Ko | 4,3 Mo | 1,4 % |
| Mon carnet | `MonCarnet.js` | 4,80 Ko | 1,89 Ko | 4,6 Mo | 1,5 % |
| Mon matériel | `MonMateriel.js` | 34,78 Ko | 11,79 Ko | 4,9 Mo | 1,6 % |
| Légèreté | `Legerete.js` | 5,09 Ko | 1,92 Ko | 6,3 Mo | 2,1 % |

---

## 1 bis. Tas JavaScript mesuré sur le site en ligne (4 décembre, 6 h 40)

Mesure prise sur https://woovy.vercel.app (version du 4 décembre, 6 h 35),
dans un navigateur Chromium, largeur 390 px, avec `performance.memory`
après 3,5 s sur chaque écran, parcourus à la suite dans le même onglet.
C'est le **tas JavaScript** de la page, pas l'empreinte complète de l'onglet
du gestionnaire de tâches (qui ajoute le rendu, les images et le processus) :
cette empreinte complète (`Maj+Échap`) n'a pas été relevée. Le tableau
ci-dessus reprend le tas JS réservé de chaque écran.

| Écran | Tas JS utilisé | Tas JS réservé |
|---|---:|---:|
| Conditions (webcam ouverte) | 2,7 Mo | 4,3 Mo |
| Ma session | 2,9 Mo | 4,6 Mo |
| Mon carnet | 3,0 Mo | 4,6 Mo |
| Mon matériel | 3,7 Mo | 4,9 Mo |
| Espace Surfrider (carte Leaflet) | 3,8 Mo | 6,0 Mo |
| Légèreté | 4,2 Mo | 6,3 Mo |
| Besoin d'aide | 4,2 Mo | 6,3 Mo |

Données transférées sur tout le parcours : 324 Ko. Le tas JavaScript reste
sous 7 Mo sur tous les écrans, très loin de la limite de 300 Mo.

## 2. Techniques réellement appliquées dans le code

1. **Chargement différé des écrans (`React.lazy`)** — `src/App.jsx` : aucun écran secondaire n'est téléchargé ni évalué avant sa visite.
2. **Isolation et destruction de Leaflet** — `src/ecrans/EspaceSurfrider.jsx` et `src/ecrans/surfrider/CarteSpots.jsx` : Leaflet (149,45 Ko / 43,75 Ko gzip + 15,09 Ko CSS) n'est chargé que sur l'Espace Surfrider, et `carte.remove()` libère l'instance au démontage.
3. **Graphique SVG maison sans bibliothèque** — `src/ecrans/surfrider/GraphiqueExposition.jsx` : 3,32 Ko (1,44 Ko gzip), chargé à la demande.
4. **Nettoyage des écouteurs, observateurs et synthèse vocale** — `src/navigation.js` (`removeEventListener`), `src/ecrans/surfrider/useLargeur.js` (`ResizeObserver.disconnect()`) et `src/ecrans/materiel/useLectureVocale.js` (`speechSynthesis.cancel()`).
5. **Requêtes API bornées et mémoïsation** — `api/_lib/depot-surfrider.js` (colonnes ciblées, pagination 1 000 lignes, 50 signalements max), `api/_lib/supabase.js` (client unique) et `useMemo` sur les calculs produit (`MonMateriel.jsx`, `GuideTailles.jsx`).
6. **CSS natif par variables** — `src/theme.css` : aucun framework CSS externe (2,92 Ko gzip).

---

## 3. Protocole pour relever la mémoire Chrome (`Maj+Échap`)

1. Ouvrir l'URL Vercel en production dans un onglet Chrome (navigation privée pour écarter les extensions).
2. Appuyer sur **`Maj+Échap`** (Gestionnaire de tâches Chrome) et repérer la colonne **Empreinte mémoire** de l'onglet Woovy.
3. Visiter chaque écran (`Ma session`, `Espace Surfrider` carte ouverte, `Conditions`, `Mon carnet`, `Mon matériel`, `Légèreté`), attendre 3 secondes et reporter la valeur en Mo ici ainsi que dans `src/donnees/memoire.js`.
