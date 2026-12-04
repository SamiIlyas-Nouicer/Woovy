# Rapport GreenSkill – Woovy (Passe 4 : finitions 05h–06h)

- **Date** : 4 décembre 2026 (06h20)
- **Périmètre** : modules ajoutés lors des lots finaux (`api/_lib/saisie-regles.js`, `src/ecrans/conditions/maree.js`, `partage/semaine.js`, `api/_lib/statistiques.js`, `api/_lib/windy.js`, `partage/avis.js`)
- **Environnement de mesure** : Node.js `v26.14.0`, mesures A/B croisées dans le même processus (7 passes après chauffe V8, médiane retenue, vérification de sortie identique par empreinte SHA-256).

---

## 1. Constats détectés et triés

| # | Fichier | Famille | Constat | Décision |
|---|---|---|---|---|
| 1 | `api/_lib/saisie-regles.js` | CPU & Mémoire | Recompilation de `new RegExp` à chaque `dureeEnChiffres()`, double `.filter()` + `.find(…some())` sur `LIEUX` dans `lireLieu()` | **Corrigé** |
| 2 | `src/ecrans/conditions/maree.js` | CPU & Mémoire | 6 tableaux intermédiaires + 2 spreads `Math.min`/`Math.max` à chaque tracé `courbeMaree()` | **Corrigé** |
| 3 | `partage/semaine.js` | CPU & Mémoire | Recréation de `new Date(...)` + `.toISOString().slice(0, 10)` à chaque session dans `lundiDe()`, alors que de nombreuses sessions partagent la même date | **Corrigé** *(cache `Map` borné à 400 dates + tests dédiés)* |
| 4 | `api/_lib/statistiques.js` | CPU | Tri `par_semaine` et `par_spot_mois` via `Intl.Collator('fr')` sur des dates ISO `AAAA-MM-JJ` / `AAAA-MM` | **Corrigé** *(tri lexicographique ISO)* |
| 5 | `api/_lib/windy.js` | CPU & Mémoire | Tableau `.filter()` intermédiaire, recalcul d'écart dans `.reduce()`, validation `new URL()` lancée même sur des webcams déjà plus éloignées que la meilleure | **Corrigé** |
| 6 | `partage/avis.js` | CPU & Mémoire | `Object.keys(THEMES)` recréé à chaque appel, `termesTechniques()` calculé en mode débutant où il n'est pas utilisé, `localeCompare` sur dates ISO, 6 tableaux intermédiaires dans `themesRecurrents()` | **Corrigé** |
| 7 | `src/ecrans/partage/carte.js` | CPU | Dessin canvas déclenché uniquement sur clic explicite (1 fois par partage), déjà chargé par `import('./carte.js')` à la demande | **Écarté** *(exécution ponctuelle, règle de filtrage du skill)* |
| 8 | `src/ecrans/ma-session/raconte.js` | CPU | Exécuté une seule fois au retour de `POST /api/saisie` sur quelques champs | **Écarté** *(exécution ponctuelle)* |

---

## 2. Comparaison avant / après mesurée

| Module | Scénario | Avant (médiane) | Après (médiane) | Gain mesuré | Empreinte SHA-256 |
|---|---|---:|---:|---:|---|
| `partage/semaine.js` (`lundiDe`) | 100 000 appels sur 120 dates | 181,54 ms | 1,41 ms | **−99,2 %** (128,8×) | `fea301e779f4` *(identique)* |
| `api/_lib/statistiques.js` *(avec `lundiDe`)* | 200 × 500 sessions | 398,23 ms | 137,13 ms | **−65,6 %** (2,90×) | `7abb71a8520e3d54` *(identique)* |
| `api/_lib/windy.js` (`lireWebcam`) | 20 000 × 10 webcams | 168,64 ms | 84,54 ms | **−49,9 %** (2,00×) | `4201e75864ba` *(identique)* |
| `src/ecrans/conditions/maree.js` (`courbeMaree`) | 20 000 × 48 h | 154,46 ms | 101,17 ms | **−34,5 %** (1,53×) | `9b57ad9d5b7c` *(identique)* |
| `api/_lib/saisie-regles.js` (`champsParRegles`) | 4 000 × 7 récits | 266,31 ms | 179,44 ms | **−32,6 %** (1,48×) | `b05f69e69a5a` *(identique)* |
| `partage/avis.js` (`trierAvis` + `themesRecurrents`) | 4 000 × 2 produits | 789,19 ms | 657,21 ms | **−16,7 %** (1,20×) | `93343f8d68f6` *(identique)* |

---

## 3. Vérifications et limites

- **Couverture de tests** : 100,0 % (lignes, branches, fonctions, instructions) sur les 6 modules modifiés, avec ajout de `partage/semaine.test.js`.
- **Lint & build** : `npm run lint` = 0 erreur, `npm run build` inchangé et vert.
- **Consommation électrique matérielle (wattmètre / RAPL)** : `non mesuré`.
