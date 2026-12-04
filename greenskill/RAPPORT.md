# Rapport final – Défi Salvia dev (`greenskill-analyser`)

Ce rapport présente le skill d'IA **`greenskill-analyser`** conçu par l'équipe **spyder edn** dans le cadre du défi Salvia dev (Nuit de l'Info 2026), ainsi que son application mesurée sur **Woovy** (en quatre passes + optimisations d'export) et sur le projet open source tiers **MiniSearch** (`v7.2.0`).

---

## 1. Le livrable : le skill `.claude/skills/greenskill-analyser/SKILL.md`

- **Emplacement** : [`.claude/skills/greenskill-analyser/SKILL.md`](../.claude/skills/greenskill-analyser/SKILL.md)
- **Déclenchement** : invoqué explicitement par `/greenskill-analyser [périmètre]` ou automatiquement par Claude lorsqu'on demande de réduire la consommation (CPU, mémoire, réseau, E/S) ou d'alléger une portion de code.
- **Méthode imposée en 5 étapes** :
  1. **Mesurer avant** (taille du build, tests, micro-benchmarks reproductibles ; écrire explicitement `non mesuré` pour toute grandeur non relevée).
  2. **Détecter** les structures énergivores dans trois familles : **Processeur**, **Mémoire**, **Réseau et E/S**.
  3. **Classer et filtrer** (gain attendu, risque) en **écartant** systématiquement le code exécuté une seule fois et les micro-optimisations.
  4. **Corriger sans régression** : 1 constat = 1 commit atomique, tests exécutés après chaque correction, ajout préalable de tests si le code touché n'est pas couvert.
  5. **Mesurer après et rapporter** : tableau comparatif avant/après vérifiant l'identité fonctionnelle, et rejet immédiat de toute piste qui dégrade ou n'améliore pas les chiffres.

---

## 2. Synthèse des campagnes d'analyse menées dans la nuit

| Campagne | Périmètre | Rapport détaillé | Constats trouvés | Corrigés | Écartés | Vérification fonctionnelle |
|---|---|---|---:|---:|---:|---|
| **Woovy — Passe 1 (minuit)** | `spots.js`, `partage/session.js`, `formulaire.js`, `Champ.jsx` | [`notre-appli-minuit.md`](notre-appli-minuit.md) | 6 | 4 | 2 | 141/141 tests verts, 100 % couverture |
| **Woovy — Passe 2 (nouveaux écrans & API)** | `conditions/calculs.js`, `open-meteo.js`, `statistiques.js`, `carnet/calculs.js`, `partage/produits.js` | [`notre-appli-3h.md`](notre-appli-3h.md) | 7 | 5 | 2 | 592/592 tests verts, 99,9 % couverture, empreintes identiques |
| **Woovy — Passe 3 (Mon matériel niveaux 2 & 3)** | `partage/seconde-vie.js`, `partage/accessoires.js`, `SecondeVie.jsx` | [`notre-appli-materiel.md`](notre-appli-materiel.md) | 4 | 3 | 1 *(rejeté après mesure)* | 100 % couverture sur les modules touchés, empreintes identiques |
| **Woovy — Export Surfrider (05h30)** | `api/_lib/csv.js`, `api/_lib/depot-surfrider.js` | Tableau ci-dessous | 2 | 2 | 0 | Fichier CSV identique au caractère près, 100 % couverture |
| **Woovy — Passe 4 (finitions 05h–06h)** | `partage/semaine.js`, `statistiques.js`, `windy.js`, `maree.js`, `saisie-regles.js`, `partage/avis.js` | [`notre-appli-finitions.md`](notre-appli-finitions.md) | 8 | 6 | 2 | 100 % couverture sur les 6 modules, empreintes SHA-256 identiques |
| **Open source — MiniSearch `v7.2.0`** | `lucaong/minisearch` (`src/**/*.ts`, 2 940 lignes TS, MIT) | [`demo-open-source.md`](demo-open-source.md) & [patch](minisearch-corrections.patch) | 5 | 3 | 2 *(dont 1 rejeté après mesure)* | 165/165 tests Jest verts, `checksumMatch: true` |
| **Total cumulé** | **2 dépôts réels (JS + TS)** | **5 rapports + 1 patch `git apply`** | **32** | **23** | **9** | **0 régression, 0 vulnérabilité** |

---

## 3. Principaux gains mesurés avant / après

### A. Sur Woovy (projet de la Nuit de l'Info)

| Module | Famille | Correction appliquée | Avant | Après | Gain mesuré |
|---|---|---|---:|---:|---:|
| `partage/semaine.js` | CPU & Mémoire | Cache borné `Map` (400 dates) dans `lundiDe()` | 181,54 ms *(100 000×)* | 1,41 ms | **−99,2 %** (128,8×) |
| `src/ecrans/conditions/calculs.js` | CPU & Mémoire | Cache `Intl.NumberFormat`, `Map` codes WMO, parcours sans `.map()` | 1 690,40 ms *(5 000×)* | 33,26 ms | **−98,0 %** (50,8×) |
| `src/ecrans/ma-session/formulaire.js` | CPU | Singleton `Intl.DateTimeFormat` + `COMPTEURS_INITIAUX` | 1 369,25 ms *(5 000×)* | 34,64 ms | **−97,5 %** (39,5×) |
| `src/donnees/spots.js` | CPU & Mémoire | Index `Map` et listes figées précalculés au chargement | 145,83 ms *(10 000×)* | 12,23 ms | **−91,6 %** (11,9×) |
| `partage/session.js` | CPU & Mémoire | Singleton `Intl.DateTimeFormat`, `Set`, closure précalculée | 490,34 ms *(5 000×)* | 45,85 ms | **−90,6 %** (10,7×) |
| `partage/produits.js` | CPU & Mémoire | Index `Map` par identifiant + `.some()` sans `flatMap` | 21,44 ms *(20 000×)* | 4,17 ms | **−80,6 %** (5,1×) |
| `partage/seconde-vie.js` | CPU & Mémoire | `maxMagasins`, lavage court-circuit, `estExposeAuSel` sans `usageDe` | 94,01 ms *(30 000×)* | 20,44 ms | **−78,3 %** (4,6×) |
| `api/_lib/open-meteo.js` | CPU & Mémoire | Entrées/chaînes horaires précalculées + tri ISO sans `localeCompare` | 419,82 ms *(2 000×)* | 210,14 ms | **−49,9 %** (2,0×) |
| `src/ecrans/carnet/calculs.js` | CPU & Mémoire | Cumul en place sans objets temporaires ni `JSON.stringify` | 131,12 ms *(500×200)* | 72,95 ms | **−44,4 %** (1,8×) |
| `partage/accessoires.js` | CPU & Mémoire | Regex en constantes, `estExposeAuSel`, boucle unique sans `.filter().map()` | 52,78 ms *(30 000×)* | 42,77 ms | **−19,0 %** (1,23×) |
| `api/_lib/statistiques.js` | CPU & Mémoire | Clés compteurs précalculées, `Intl.Collator`, puis tri ISO `par_semaine`/`par_spot_mois` + `lundiDe` mémoïsé | 398,23 ms *(200×500, avec `par_semaine`)* | 137,13 ms | **−65,6 %** (2,90×) |
| `api/_lib/windy.js` | CPU & Mémoire | Sélection de la webcam en une passe, validation URL court-circuitée | 168,64 ms *(20 000×10)* | 84,54 ms | **−49,9 %** (2,00×) |
| `src/ecrans/conditions/maree.js` | CPU & Mémoire | Tracé `courbeMaree` en une passe sans tableaux intermédiaires ni spreads | 154,46 ms *(20 000×48 h)* | 101,17 ms | **−34,5 %** (1,53×) |
| `api/_lib/saisie-regles.js` | CPU & Mémoire | RegExp précompilée et parcours `LIEUX` en une passe sans `.filter()` | 266,31 ms *(4 000×7)* | 179,44 ms | **−32,6 %** (1,48×) |
| `partage/avis.js` | CPU & Mémoire | Pas de `termesTechniques` en mode débutant, tri dates ISO, `themesRecurrents` sans tableaux intermédiaires | 789,19 ms *(4 000×2)* | 657,21 ms | **−16,7 %** (1,20×) |
| `api/_lib/csv.js` | CPU & Mémoire | Lignes du CSV écrites directement, sans `map` + `join` ni tableau de lignes ; en-tête écrit une fois ; `COLONNES_EXPORT` gelée | 19,2 ms *(1 export de 20 000 sessions, médiane de 15 passes, 2 séries)* | 15,4 ms *(3 séries)* | **−20 %** (1,25×), fichier identique au caractère près |
| `api/_lib/depot-surfrider.js` | Mémoire | Lignes ajoutées une par une au lieu de `push(...data.map(...))` (plus de tableau intermédiaire par page) | non mesuré | non mesuré | non mesuré |
| `partage/produits.json` (logos de marque) | Réseau | Logos de marque Decathlon demandés en 120 px de large (`?format=auto&f=120x0`) au lieu de l'image d'origine | 36 636 octets *(11 093 + 25 543, deux logos, mesuré avec curl)* | 2 753 octets *(1 630 + 1 123)* | **−92 %** |
| `src/composants/Champ.jsx` | Mémoire DOM | Déduplication mémorisée (`useMemo`) des `<option>` de `<datalist>` | 19 nœuds (2 doublons) | 17 nœuds uniques | **−2 nœuds DOM**, 0 warning React |

### B. Sur le projet open source tiers MiniSearch (`v7.2.0`, corpus *Divina Commedia*, 14 097 docs)

*(Médianes sur 5 passes croisées A/B dans le même processus Node v26.14.0, patch reproductible dans [`greenskill/minisearch-corrections.patch`](minisearch-corrections.patch).)*

| Opération benchmarkée | Fichier(s) | Avant (`v7.2.0`) | Après (3 commits) | Gain mesuré |
|---|---|---:|---:|---:|
| `termCount` (`SearchableMap.size`, 30×) | `SearchableMap.ts` | 249,60 ms | 46,90 ms | **−81,2 %** (5,3×) |
| Suppression de 500 documents (`remove`) | `MiniSearch.ts`, `SearchableMap.ts` | 9,76 ms | 4,97 ms | **−49,1 %** (2,0×) |
| Itération par préfixe (`50 × atPrefix('c')`) | `TreeIterator.ts` | 39,05 ms | 20,29 ms | **−48,1 %** (1,9×) |
| Nettoyage `vacuum` (1 000 suppressions) | `MiniSearch.ts`, `TreeIterator.ts` | 36,64 ms | 23,95 ms | **−34,6 %** (1,5×) |
| Recherche exacte radix (`100 000 × get`) | `SearchableMap.ts` | 51,57 ms | 44,43 ms | **−13,8 %** |
| Recherche multi-termes BM25 (`1 200` requêtes) | `MiniSearch.ts`, `SearchableMap.ts` | 1 583,06 ms | 1 409,36 ms | **−11,0 %** |

---

## 4. Évaluation : coût en tokens vs gain sur la consommation du code

### Coût estimé de l'usage du skill (sans inventer de compteur absent)
- **Compteur API facturé (`claude -p --output-format json`)** : `non mesuré` (exécuté au fil de la session de développement sans télémétrie isolée par passe).
- **Estimation transparente par volume réel de code analysé (~4 octets/token)** :
  - **MiniSearch** (~105 Ko d'entrée + diff/rapport) : **~30 k tokens** (~0,13 \$ au tarif public indicatif Sonnet : 3 \$ / 1M entrée, 15 \$ / 1M sortie).
  - **Woovy (Passes 1 à 4 + export)** (~95 Ko de code ciblé + skill + diffs/rapports) : **~45 k tokens** (~0,20 \$).
  - **Total cumulé** : **~75 k tokens** (~0,33 \$ au total), soit un **coût ponctuel unique** payé au moment de la revue.

### Rentabilité écologique et énergétique
- **Pour un projet open source très diffusé (MiniSearch)** : chaque tranche de 10 millions de recherches BM25 économise environ **24 minutes de CPU pur** côté navigateurs et serveurs (~146 heures CPU par an à ce débit), en plus des économies sur `autoSuggest` (−48 %), `remove` (−49 %) et `termCount` (−81 %). Le coût ponctuel de l'analyse est amorti très rapidement.
- **Pour une application web comme Woovy** : les gains évitent la recréation répétée d'objets ICU (`Intl.DateTimeFormat` / `Intl.NumberFormat`), de `Date`, de `URL`, de `RegExp` et de tableaux éphémères sur téléphone (moins de cycles CPU et de ramasse-miettes, donc moins de batterie consommée), tout en gardant le socle JS initial à **82,23 Ko gzip** pour 8 écrans découpés à la demande.
- **Point de vigilance démontré par l'expérience** : un skill d'IA ne doit **jamais** optimiser à l'aveugle. Lors de l'audit de MiniSearch, le passage de `Map.keys()` + `get()` à `for (const [k, v] of map)` a provoqué une **régression mesurée** en V8 à cause des allocations de tuples sur 3 millions d'itérations. L'étape 5 du skill (*mesurer après*) a permis de rejeter cette piste avant livraison.

---

## 5. Transparence sur ce qui n'est pas mesuré

Conformément à la règle de rigueur du skill :
- **Consommation électrique matérielle (wattmètre / RAPL)** : `non mesuré` (les gains présentés portent sur le temps CPU mesuré et les allocations mémoire évitées).
- **Compteur exact de tokens API par passe** : `non mesuré` (estimé de manière reproductible à partir du nombre exact d'octets lus et écrits).
- **Mémoire navigateur Chrome (`Maj+Échap`) sur l'URL déployée** : suivie séparément dans [`docs/memoire.md`](../docs/memoire.md).
