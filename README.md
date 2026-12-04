# Woovy — Surfe. Note. Protège l'océan.

Application web réalisée en une nuit par l'équipe **spyder edn** pour la **Nuit de l'Info 2026** (sujet national **Surfrider Foundation**).

Woovy permet aux surfeurs et watermen de consulter les conditions de leur spot, d'enregistrer leur session en 30 secondes (sans mot de passe) et de fournir à Surfrider des données d'exposition et de pollution visualisables et exportables en CSV.

- **Dépôt GitHub** : https://github.com/SamiIlyas-Nouicer/Woovy
- **Site déployé (Vercel)** : https://woovy.vercel.app
- **Page produit (défi Decathlon)** : https://woovy.vercel.app/#/materiel
- **Page Légèreté (défi Red Bull)** : https://woovy.vercel.app/#/legerete
- **Documentation** : [`docs/`](docs/) — [API](docs/api.md), [base de données](docs/base-de-donnees.md), [textes](docs/textes.md), [Toyota](docs/toyota.md), [Decathlon](docs/decathlon.md), [Brandak](docs/brandak.md), [mémoire](docs/memoire.md), [démo](docs/demo.md) ; rapport greenskill : [`greenskill/RAPPORT.md`](greenskill/RAPPORT.md)

---

## Les écrans de l'application

| Route | Écran | Fonctionnalités principales |
|---|---|---|
| `#/conditions` | **Conditions** | Houle, vagues, vent, météo, température de l'eau et estimation de marée sur 48 h via Open-Meteo (marine + météo), bouton « Démarrer ma session » préremplissant le spot. |
| `#/session` | **Ma session** | Formulaire complet de la fiche Surfrider (pseudo, ville/spot avec autocomplétion, date, horaires, durée calculée, activité, fréquentation baigneurs/nautiques/bateaux, produits, pollutions, symptômes, remarques). |
| `#/carnet` | **Mon carnet** | Historique des sessions d'un surfeur retrouvé par son pseudo, bilan sur 12 mois et graphique d'exposition mensuel. |
| `#/surfrider` | **Espace Surfrider** | Chiffres clés sur 12 mois, carte Leaflet interactive des spots (chargée à la demande), graphique SVG maison par mois/spot, 50 derniers signalements de pollution et export CSV sécurisé (`;`, BOM UTF-8, protection formules). |
| `#/materiel` | **Mon matériel** *(Decathlon)* | Page produit « caméléon » pilotée par les données (`lot`, `technique`, `simple`) : guide des tailles interactif, accessoires conseillés selon la météo du spot, indice Seconde Vie / réparabilité, mode lecture épurée + taille du texte (100–150 %) + synthèse vocale, et conseil Débutant / Expert (`POST /api/conseil`). |
| `#/legerete` | **Légèreté** *(Red Bull)* | Suivi transparent du budget mémoire (< 300 Mo), tailles exactes du build et techniques appliquées dans le code. |

---

## Lancer le projet en local

Prérequis : **Node.js 22+** (testé également sous Node 26) et **npm**.

```bash
npm ci
npm run dev
```

### Commandes principales

| Commande | Action |
|---|---|
| `npm run dev` | Lance le serveur de développement Vite |
| `npm run lint` | Vérifie tout le code avec ESLint |
| `npm test` | Exécute la suite de tests Vitest (`vitest run`) |
| `npm test -- --coverage` | Lance les tests avec rapport de couverture v8 |
| `npm run build` | Construit le bundle de production dans `dist/` |
| `npm run preview` | Prévisualise le build de production en local |

### Variables d'environnement (côté serveur uniquement, dans `api/`)

Aucune clé n'est jamais exposée dans le front (`src/`).

| Variable | Rôle |
|---|---|
| `SUPABASE_URL` | Adresse du projet Postgres Supabase |
| `SUPABASE_SECRET_KEY` | Clé secrète serveur (`service_role`, RLS activé sans règle publique) |
| `ANTHROPIC_API_KEY` | *(Optionnel)* Clé API Claude pour `POST /api/conseil` — sans clé ou en cas d'erreur, le moteur de règles (`partage/conseil-regles.js`) prend le relais automatiquement |

Schéma SQL complet dans [`docs/base-de-donnees.md`](docs/base-de-donnees.md) et contrat d'API dans [`docs/api.md`](docs/api.md).

---

## Architecture et choix techniques

- **Un seul projet JavaScript** à la racine (`src/` pour React 19 + Vite 8, `api/` pour les fonctions serverless Vercel, `partage/` pour la logique métier partagée entre front et back).
- **Sobriété des dépendances** : seulement 4 dépendances runtime (`react`, `react-dom`, `leaflet`, `@supabase/supabase-js` côté serveur uniquement), zéro framework CSS (variables CSS natives dans `src/theme.css`), graphiques SVG faits maison sans bibliothèque tierce.
- **Chargement à la demande (`React.lazy`) et installabilité** : chaque écran, la carte Leaflet et le graphique SVG ne sont téléchargés qu'à leur affichage, les ressources (`carte.remove()`, `ResizeObserver.disconnect()`, `removeEventListener`, `speechSynthesis.cancel()`) sont libérées au démontage, et un `manifest.webmanifest` rend le site installable sur téléphone.
- **Usage maîtrisé de l'IA** :
  - Côté application : `POST /api/conseil` interroge d'abord le cache Postgres (`conseils_ia`), appelle ensuite l'API Claude (`claude-haiku-5-5`, `max_tokens: 400`, entrée bornée à 1 000 caractères, sans SDK externe), et bascule sans erreur sur le moteur de règles déterministe `partage/conseil-regles.js` si la clé est absente ou le service indisponible.
  - Côté développement : skills dédiés dans `.claude/skills/` (`greenskill-analyser`, `a11y`, `checklist-defi`, `deploy`, `demo`).

### Difficultés rencontrées

- **Réconcilier des produits hétérogènes (Decathlon)** sans aucun branchement sur le nom du produit : résolu en déduisant le gabarit et les sections visibles à partir de critères structurels (`details.length`, présence de `notice`, `quantite_lot > 1`, `impact_co2_kg`, `magasins`).
- **Maintenir la qualité TPS en parallèle sur une nuit** : ajout d'une chaîne PR (`verif-pr.yml`) reprenant SonarCloud, couverture ≥ 80 % et Trivy avant fusion, pour protéger `main`.
- **Éviter les optimisations contre-productives** : les micro-benchmarks avant/après ont montré que certaines réécritures intuitives peuvent dégrader V8 (cas documenté sur l'itération de `Map` dans MiniSearch) et ont guidé les choix retenus.

---

## Ce que fait Woovy

**Pour le surfeur, avant la session** (`#/conditions`)
- Houle, période, vent, eau, air et courbe des marées du spot choisi (Open-Meteo, sans clé).
- Les douze prochaines heures en bande défilante, chacune notée sur 5 par rapport à la meilleure heure de la journée, et le « meilleur moment » limité aux deux ou trois meilleures heures qui se suivent (`partage/qualite-surf.js` : houle, période, vent de terre ou de mer selon l'orientation du spot, marée). C'est une indication calculée par des règles simples, pas une prévision officielle.
- Première et dernière lumière, rappel « crème solaire minérale » quand l'indice UV dépasse 3, combinaison conseillée selon la température de l'eau.
- Alerte « eau après la pluie » au-dessus de 10 mm en 48 heures (seuil indicatif choisi par l'équipe), avec un lien vers la qualité de l'eau.
- Webcam du spot (API Webcams de Windy) : des images récentes, pas un flux vidéo.
- Spots favoris en tête de liste, bouton « Spot le plus proche » (la position reste dans le téléphone).

**Pendant** (`#/session`)
- Session notée en 30 secondes : durée en un geste, qualité de l'eau en pastilles, le reste de la fiche Surfrider sous « Plus de détails ».
- « Dicter ma session » : un récit en quelques mots remplit le formulaire (IA si une clé est configurée, règles simples sinon).

**Après** (`#/carnet`)
- Bilan sur douze mois, semaines d'affilée, total du mois, plus longue session, spot favori, graphique des huit dernières semaines.
- « Partager ma session » (carte image) et « Exporter mes sessions » (CSV).

**Son matériel** (`#/materiel`) : voir la section Decathlon ci-dessous.

**Pour Surfrider** (`#/surfrider` et `#/eau`)
- Chiffres clés, carte des spots, sessions par semaine, temps moyen, derniers signalements, filtres par spot et par période.
- Export CSV qui reprend les filtres choisis (séparateur `;`, BOM, formules neutralisées).

## Défi Decathlon : les quatre niveaux et où les voir

Tout se passe dans l'onglet **Mon matériel** (`#/materiel`). Détails dans [`docs/decathlon.md`](docs/decathlon.md).

| Niveau | Ce qui est fait | Où le voir |
|---|---|---|
| 1 | Page produit qui change de gabarit d'après les données (`lot`, `technique`, `simple`), jamais d'après le nom | Ouvrir les chaussettes puis le vélo : l'étiquette du gabarit et l'ordre des sections changent |
| 2 | Guide des tailles, accessoires selon les conditions du spot, Seconde Vie et réparabilité | Sections du même nom dans la fiche des chaussettes et du vélo |
| 3 | Lecture épurée, taille du texte, résumé lu à voix haute | Barre d'icônes sous la photo du produit |
| 4 | Conseil Débutant / Expert (IA si une clé est configurée, sinon règles ou texte fourni par la fiche) et avis triés | « Conseil pour ton niveau » et « Avis clients » |

Le catalogue contient deux produits fournis par Decathlon (chaussettes, vélo) et deux **fiches de démonstration** écrites par l'équipe (combinaison, crème solaire, marque « DÉMO OCÉAN »), signalées à l'écran par « Produit et avis de démonstration » et illustrées par un dessin, sans photo. Tous les avis affichés sont des avis de démonstration.

## Améliorations prévues

- Webcam du spot : branchée sur l'API Webcams de Windy, essayée en ligne avec la vraie clé le 4 décembre à 6 h 40 (Biarritz, Grande Plage). Ce sont des images récentes, pas un flux vidéo ; de nuit, l'image est noire.
- Coefficient de marée : Open-Meteo ne le fournit pas ; la courbe est une estimation du niveau de la mer.
- Note du créneau et orientation des spots : règles et valeurs approximatives, à affiner avec des surfeurs.
- Mode hors ligne complet : non fait (le site est installable, mais il faut du réseau).

---

## Les 5 défis relevés

| Défi | Ce qui est livré | Documentation |
|---|---|---|
| **Toyota TPS** | Quality Gate SonarCloud vert, 100 % de couverture sur le code applicatif, 0 vulnérabilité Trivy / `npm audit`, commits réguliers, vérification PR avant merge | `.github/workflows/verif-pr.yml` |
| **Decathlon** | Page `#/materiel` caméléon (niveaux 1 à 4 : gabarits dynamiques, guide des tailles, accessoires météo, Seconde Vie, lecture épurée + synthèse vocale, conseil par niveau `POST /api/conseil` IA/règles, avis triés), vitrine avec deux fiches de démonstration pour surfer | [`docs/decathlon.md`](docs/decathlon.md) |
| **Brandak** | Pack de 5 visuels cohérents + détournement « carte de session à partager » + thème par variables CSS | [`docs/brandak.md`](docs/brandak.md) |
| **Red Bull (< 300 Mo)** | Découpage `React.lazy`, Leaflet isolé/détruit, SVG maison, socle JS initial ~75,2 Ko gzip, écran dédié `#/legerete` | [`docs/memoire.md`](docs/memoire.md) |
| **Salvia dev** | Skill `.claude/skills/greenskill-analyser/SKILL.md` appliqué en 3 passes sur Woovy et sur le projet open source MiniSearch `v7.2.0` (patch reproductible + bilan tokens vs gains) | [`greenskill/RAPPORT.md`](greenskill/RAPPORT.md) |
