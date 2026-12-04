# Page produit « Mon matériel » (défi Decathlon)

## Données

`partage/produits.json` est extrait des deux fichiers fournis par Decathlon
(`chaussettes.json` et `velo.json`, 370 Ko à eux deux) : on n'y garde que les
champs affichés, soit environ 22 Ko.

| Champ du catalogue | Origine dans le JSON Decathlon |
|---|---|
| `nom`, `marque`, `nature` | `webLabel`, `brandLabel`, `natureLabel` |
| `accroche`, `pour_qui` | `catchline`, `designedFor` |
| `note` | `reviews.notation`, `reviews.count` |
| `variantes[]` | `models[]` : libellé, couleur, composition, disponibilité, première image |
| `variantes[].tailles[]` | `skus[]` : taille, prix, prix précédent, quantité du lot, prix à l'unité, disponibilité, nombre de magasins |
| `atouts[]` | `productBenefits[]` |
| `caracteristiques[]` | `structurationValues[]`, regroupées par type, sans les lignes « non concerné » |
| `details[]` | `functionalities[]` |
| `entretien` | `maintenanceAdv`, `careSymbols`, `storageAdv`, `usageRestriction`, `notice` |
| `tests`, `garantie` | `labTests`, `guarantee` |
| `impact_co2_kg` | `climateImpactKgCO2e`, arrondi au centième |

Ajouts de l'équipe : `id` et `usage_surf` (le lien du produit avec la session de
surf). Les images sont demandées en 480 px de large (`?format=auto&f=480x0`),
soit une vingtaine de Ko au lieu de 1,6 Mo.

## Produits de démonstration pour surfer

`docs/produits/surf_combinaison.json` et `docs/produits/surf_creme.json` sont deux
fiches au format Decathlon écrites par l'équipe (champ `demonstration`, marque
« DÉMO OCÉAN »). Elles sont extraites dans `partage/produits.json` avec la même
correspondance que ci-dessus, plus : `demonstration`, `famille`
(`productNatureGroupLevel1.label`, qui choisit l'illustration), `texte_debutant` et
`texte_expert` (repli du conseil), `resume_audio` (lu en premier par la voix).
Elles n'ont ni photo (illustration SVG à la place) ni lien vers decathlon.fr, et
portent la mention « Produit et avis de démonstration ». Leurs avis sont repris
dans `partage/avis-demo.json` ; les dates y sont ajoutées par l'équipe (les fiches
n'en donnent pas).

Pour les chaussettes et le vélo, `logo_marque` reprend le `brandLogoUrl` fourni
par Decathlon, demandé en 120 px de large (1 à 2 Ko au lieu de 11 à 25 Ko) : c'est cette
image qui est affichée, aucun logo n'est dessiné.

La vitrine range les produits d'après les sports de la fiche : « Pour surfer »
(le sport « surf » est cité), puis « Pour aller au spot ».

## Gabarit choisi d'après les données

`partage/produits.js` ne lit jamais le nom du produit.

| Gabarit | Condition | Ordre des sections |
|---|---|---|
| `technique` | au moins 4 composants décrits, ou une notice | choix, guide des tailles, composants, caractéristiques, points forts, magasins, accessoires, entretien, Seconde Vie, tests |
| `lot` | une taille vendue par plusieurs pièces | choix, guide des tailles, points forts, accessoires, caractéristiques, entretien, Seconde Vie, impact carbone, tests |
| `simple` | sinon | choix, guide des tailles, points forts, accessoires, caractéristiques, entretien, Seconde Vie, tests |

Une section sans donnée n'est pas affichée. Un troisième produit ajouté au
catalogue prend donc sa forme sans toucher au code.

## Niveau 2 : guide des tailles, accessoires, Seconde Vie

Trois blocs, chacun calculé par des fonctions pures sur la fiche du produit.

**Guide des tailles** (`partage/guide-tailles.js`). Si un détail de la fiche
donne des plages « XS : 154 - 165 cm », le guide demande la taille en cm. Si
les tailles sont des fourchettes « 39/42 », il demande la pointure. À la limite
de deux tailles, il conseille la plus petite et cite la phrase de la fiche qui
le dit. Il montre le stock de la couleur choisie et le nombre de magasins. Un
bouton reporte la taille dans « Mon choix ».

**Accessoires pour ton spot** (`partage/accessoires.js`). L'usage vient de la
fiche : une « taille de roue » indique un produit qui roule, la « charge
maximale » est lue dans les caractéristiques, un symbole de lavage indique un
textile, et le mot « salin » est cherché dans l'entretien. Les conditions
viennent de `GET /api/conditions` pour le spot retenu (celui de la dernière
session, modifiable).

| Accessoire | Quand |
|---|---|
| Porte-planche latéral | produit qui roule, avec une charge maximale connue (citée) |
| Antivol | produit qui roule |
| Éclairage, ou rappel d'installer celui livré avec le produit (lu dans la fiche) | produit qui roule, sortie de 2 h qui finit après le coucher du soleil (heure approximative par mois) |
| Garde-boue | produit qui roule, pluie, averses ou orage |
| Gants et coupe-vent | produit qui roule, air sous 12 °C ou vent d'au moins 20 nœuds |
| Lubrifiant anti-corrosion | la fiche d'entretien parle d'air salin |
| Chaussons en néoprène | textile, eau sous 15 °C |
| Poncho de bain | textile, air sous 15 °C ou eau sous 16 °C |
| Sac étanche | textile |

Ce sont des familles d'accessoires : aucune référence ni aucun prix inventé.
Sans conditions (API indisponible), seules les règles qui n'en dépendent pas
restent.

**Seconde Vie et réparabilité** (`partage/seconde-vie.js`). Un indice Woovy,
annoncé comme non officiel, compte cinq critères : notice en ligne, au moins
4 composants décrits, atelier (une taille en magasin), garantie d'au moins
2 ans, conseils d'entretien. Si l'impact carbone est connu, il est divisé par
1, 3 et 5 ans d'usage. Les gestes viennent de la fiche : température maximale
de lavage, rinçage si l'air salin est cité, restriction d'usage, puis le
programme Seconde Vie de Decathlon.

## Niveau 3 : confort de lecture

Une barre « Confort de lecture » au-dessus de la fiche (`src/ecrans/materiel/lecture.js`) :

- **Lecture épurée** (bouton à état, `aria-pressed`) : seuls restent le nom, le
  prix, « Mon choix », le guide des tailles et trois points forts. Image,
  accroche et autres sections sont masquées.
- **Taille du texte** : de 100 à 150 % par pas de 25 %. La barre garde sa taille
  et les textes de la fiche suivent (tailles en `em`).
- **Écouter le résumé** : synthèse vocale du navigateur en fr-FR. Le résumé est
  construit à partir des données (nom, marque, prix de la taille choisie, note,
  trois points forts, usage en surf). Le bouton n'apparaît pas si le navigateur
  n'a pas de synthèse vocale, et la lecture s'arrête quand on quitte la fiche.

La lecture épurée et la taille du texte sont retenues sur l'appareil
(`localStorage`, clé `woovy-lecture`). Un réglage abîmé revient aux valeurs par
défaut.

## Conseil Débutant / Expert

`POST /api/conseil` (voir [api.md](api.md)) répond avec l'API Claude quand elle
est disponible. Sinon, `partage/conseil-regles.js` assemble le conseil à partir
des données du produit, jamais de son nom :

| Niveau | Règles, dans l'ordre (une règle sans donnée est sautée) |
|---|---|
| `debutant` | usage en surf, niveau de pratique (« débutant », « tous niveaux » ou « confirmé »), restriction d'usage, notice, première consigne d'entretien |
| `expert` | trois points forts au plus, consigne contre le sel (celle du catalogue s'il en parle), lot de plusieurs pièces, garantie |
