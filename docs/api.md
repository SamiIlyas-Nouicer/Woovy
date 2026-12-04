# Contrat d'API

Le front (`src/`) appelle uniquement des routes `/api/...`. Chaque route est une
fonction Vercel de `api/`. Ce document est la frontière entre le front et le
back : on le modifie avant de changer le code.

## Conventions

- Corps et réponses en JSON (`Content-Type: application/json; charset=utf-8`),
  sauf l'export CSV.
- Noms de champs en français, en `snake_case`, identiques aux colonnes de la base
  (voir [base-de-donnees.md](base-de-donnees.md)).
- Dates `AAAA-MM-JJ`, heures `HH:MM` (heure locale du spot), durées en minutes.
- Pas d'authentification : un surfeur est reconnu par son pseudo.
- Les clés (Supabase, Claude) ne sont lues que dans `api/`.

### Erreurs

Toutes les routes répondent de la même façon en cas d'erreur :

```json
{ "erreur": "Certains champs sont invalides.", "champs": { "heure_fin": "Heure attendue au format HH:MM." } }
```

`champs` n'est présent que pour une erreur de validation (400).

| Code | Sens |
|---|---|
| 400 | Paramètre ou corps invalide |
| 405 | Méthode non prise en charge (en-tête `Allow` renseigné) |
| 500 | Erreur de la base ou erreur inattendue |
| 502 | Un service externe (Open-Meteo) n'a pas répondu correctement |

### Forme des fonctions

Chaque fichier de `api/` exporte un gestionnaire au standard web :

```js
export default {
  async fetch(request) {
    return Response.json({ ok: true })
  },
}
```

Les fichiers et dossiers de `api/` dont le nom commence par `_` (par exemple
`api/_lib/`) ne deviennent pas des routes. Les tests (`*.test.js`) sont écartés du
déploiement par `.vercelignore`.

## Objet `session`

```json
{
  "id": "0b0f6c1e-4c53-4c0e-9d49-0d3f5a2f7a10",
  "cree_le": "2026-12-03T22:41:07.512Z",
  "pseudo": "lea_40",
  "ville": "Hossegor",
  "spot": "La Gravière",
  "latitude": 43.67,
  "longitude": -1.44,
  "date_session": "2026-12-03",
  "heure_debut": "08:15",
  "heure_fin": "09:45",
  "duree_minutes": 90,
  "activite": "surf",
  "baigneurs": 4,
  "pratiquants_nautiques": 12,
  "bateaux_peche": 0,
  "bateaux_loisir": 1,
  "bateaux_voile": 0,
  "produits": ["creme_solaire", "autre"],
  "produit_autre": "wax",
  "pollutions": ["dechets"],
  "symptomes": ["otite"],
  "observations": "Beaucoup de plastique sur la laisse de mer."
}
```

| Champ | Obligatoire | Règle |
|---|---|---|
| `pseudo` | oui | 2 à 30 caractères, enregistré en minuscules |
| `ville`, `spot` | oui | 1 à 80 caractères |
| `latitude`, `longitude` | non | nombres ou `null` ; renseignés quand le spot est connu |
| `date_session` | oui | pas après la date du jour à Paris (fuseau `Europe/Paris`) |
| `heure_debut`, `heure_fin` | oui | une fin avant le début signifie un passage de minuit |
| `duree_minutes` | calculé | 1 à 1439 ; jamais lu dans la requête |
| `activite` | non (`surf`) | `surf`, `kitesurf`, `bodyboard`, `paddle`, `planche_a_voile`, `nage`, `autre` |
| `baigneurs`, `pratiquants_nautiques` | non (0) | entier de 0 à 9999 |
| `bateaux_peche`, `bateaux_loisir`, `bateaux_voile` | non (0) | entier de 0 à 999 |
| `produits` | non (`[]`) | `creme_solaire`, `parfum_deodorant`, `creme_hydratante`, `maquillage`, `essence`, `cigarette`, `engrais_pesticides`, `peintures`, `autre` |
| `produit_autre` | si `autre` est coché | 1 à 80 caractères, sinon `null` |
| `pollutions` | non (`[]`) | `dechets`, `hydrocarbures`, `mousse`, `eau_coloree`, `odeur`, `algues` |
| `symptomes` | non (`[]`) | `otite`, `gastro`, `irritation_peau`, `irritation_yeux` |
| `observations` | non | 500 caractères au plus, sinon `null` |

Ces règles sont codées une seule fois, dans `partage/session.js`, et servent au
formulaire comme à l'API.

## Routes

### `POST /api/sessions` : enregistrer une session

Corps : un objet `session` sans `id`, `cree_le` ni `duree_minutes`.

- `201` : `{ "session": { … } }`, la session complète telle qu'enregistrée.
- `400` : erreur de validation avec `champs`.

### `GET /api/sessions?pseudo=lea_40&limite=50` : carnet d'un surfeur

- `pseudo` obligatoire ; `limite` facultative (1 à 200, 50 par défaut).
- `200` : `{ "sessions": [ { … } ] }`, de la plus récente à la plus ancienne.

### `GET /api/statistiques?du=2026-01-01&au=2026-12-03&ville=Hossegor&spot=La%20Gravière`

Tous les filtres sont facultatifs. Sans dates : les douze derniers mois, soit du
premier jour du mois d'il y a onze mois jusqu'à la date du jour à Paris. Une date
seule complète l'autre (`au` vaut alors la date du jour, `du` le premier jour du
mois d'il y a onze mois avant `au`). `ville` et `spot` sont comparés tels quels.

- `400` si une date est invalide ou si `du` est après `au`.

```json
{
  "periode": { "du": "2026-01-01", "au": "2026-12-03" },
  "total_sessions": 128,
  "surfeurs": 23,
  "duree_totale_minutes": 11520,
  "duree_moyenne_minutes": 90,
  "signalements": 24,
  "sessions_avec_symptomes": 7,
  "par_mois": [{ "mois": "2026-11", "sessions": 14, "minutes": 1260 }],
  "par_semaine": [{ "semaine": "2026-11-30", "sessions": 5, "minutes": 430 }],
  "par_spot": [
    { "ville": "Hossegor", "spot": "La Gravière", "latitude": 43.67, "longitude": -1.44, "sessions": 9, "minutes": 800 }
  ],
  "par_spot_mois": [
    { "ville": "Hossegor", "spot": "La Gravière", "mois": "2026-11", "sessions": 3, "minutes": 270 }
  ],
  "produits": [{ "code": "creme_solaire", "sessions": 61 }],
  "pollutions": [{ "code": "dechets", "sessions": 17 }],
  "frequentation_moyenne": {
    "baigneurs": 12.4,
    "pratiquants_nautiques": 8.1,
    "bateaux_peche": 0.3,
    "bateaux_loisir": 0.9,
    "bateaux_voile": 0.5
  }
}
```

- `minutes` est le temps d'exposition cumulé : la somme des `duree_minutes`.
- `signalements` compte les sessions avec au moins une pollution cochée,
  `sessions_avec_symptomes` celles avec au moins un symptôme.
- `par_semaine` ne contient que les semaines qui ont au moins une session ;
  `semaine` est la date de son lundi, triée par ordre croissant.
- `par_mois` ne contient que les mois qui ont au moins une session ; il est trié
  par mois croissant. `par_spot_mois` croise spot et mois, trié par ville, spot
  puis mois croissant.
- `par_spot`, `produits` et `pollutions` sont triés par nombre de sessions
  décroissant (puis, pour `par_spot`, par minutes décroissantes) ; à égalité, par
  ordre alphabétique. `latitude` et `longitude` d'un spot
  sont celles de sa première session qui en a, sinon `null`.
- `duree_moyenne_minutes` est arrondie à la minute, les moyennes de fréquentation
  au dixième. Sans session : compteurs à 0 et listes vides.

### `GET /api/signalements?du=&au=&ville=&spot=&limite=50` : signalements de pollution

Sessions où au moins une pollution a été cochée. Filtres facultatifs (`ville` et
`spot` comparés tels quels) ; sans dates,
aucune borne de date. `limite` : 1 à 200, 50 par défaut.

```json
{
  "signalements": [
    {
      "id": "0b0f6c1e-4c53-4c0e-9d49-0d3f5a2f7a10",
      "date_session": "2026-12-03",
      "ville": "Hossegor",
      "spot": "La Gravière",
      "latitude": 43.67,
      "longitude": -1.44,
      "pollutions": ["dechets"],
      "observations": "Beaucoup de plastique sur la laisse de mer."
    }
  ]
}
```

Triés de la plus récente à la plus ancienne. Le pseudo n'est pas renvoyé.

### `GET /api/export?du=&au=&ville=&spot=&pseudo=` : export CSV

Mêmes filtres que les statistiques, à une différence près : sans dates, l'export
contient toutes les sessions, sans borne de date. Sessions triées par date puis
heure de début croissantes.

- `200`, `Content-Type: text/csv; charset=utf-8`,
  `Content-Disposition: attachment; filename="sessions-surfrider.csv"`.
- Avec `pseudo` (facultatif, 30 caractères au plus, comparé en minuscules), l'export ne contient que
  les sessions de ce surfeur : c'est le bouton « Exporter mes sessions » de Mon carnet. Le fichier
  s'appelle alors `mes-sessions-woovy.csv`. Même format, mêmes protections.
- Une ligne d'en-tête puis une ligne par session, colonnes dans l'ordre de l'objet
  `session`. Séparateur `;`, BOM UTF-8 (ouverture directe dans un tableur),
  listes jointes par `|`.
- Une cellule de texte qui commence par `=`, `+`, `-`, `@`, une tabulation ou un
  retour chariot est précédée d'une apostrophe pour qu'un tableur ne l'exécute pas
  comme une formule. Les nombres (une longitude négative, par exemple) restent
  tels quels. Une cellule qui contient `;`, `"` ou un saut de ligne est entourée
  de guillemets, ses guillemets doublés. Une valeur `null` donne une cellule vide.

### `GET /api/conditions?latitude=43.66&longitude=-1.44`

`latitude` et `longitude` sont obligatoires. La fonction interroge en parallèle
l'API marine et l'API météo d'Open-Meteo, et fusionne les deux réponses heure
par heure. Réponse mise en cache 30 minutes (`Cache-Control: public, s-maxage=1800`).
La position est arrondie à 0,01° pour que les visiteurs d'un même spot partagent le cache.

```json
{
  "position": { "latitude": 43.625, "longitude": -1.458 },
  "actuel": {
    "heure": "2026-12-03T23:30",
    "vagues_m": 1.5,
    "vagues_direction": 300,
    "vagues_periode_s": 11.2,
    "houle_m": 1.5,
    "houle_direction": 300,
    "houle_periode_s": 9.4,
    "eau_c": 14.7,
    "niveau_mer_m": 0.5,
    "air_c": 7.8,
    "vent_noeuds": 5.5,
    "vent_direction": 96,
    "rafales_noeuds": 7.4,
    "code_meteo": 0,
    "uv": 1.2
  },
  "heures": [{ "heure": "2026-12-04T00:00", "vagues_m": 1.6 }],
  "source": { "nom": "Weather data by Open-Meteo.com", "url": "https://open-meteo.com/" },
  "pluie_48h_mm": 12.4,
  "soleil": { "lever": "2026-12-04T08:12", "coucher": "2026-12-04T17:21" },
  "webcam": false
}
```

`pluie_48h_mm` (cumul des 48 heures passées) et `soleil` viennent d'une troisième requête à l'API météo
(`past_days=2`, `daily=sunrise,sunset`). Si elle échoue, les deux valent `null` et le reste est servi.

- `heures` : 48 entrées à partir de l'heure en cours (heure de Paris), avec les
  mêmes clés que `actuel`. `actuel` est la première d'entre elles. Une valeur
  absente chez Open-Meteo vaut `null`.
- `400` : latitude ou longitude absente ou hors limites, avec le détail dans `champs`.
- Directions en degrés, d'où viennent la houle et le vent (0 = nord).
- `niveau_mer_m` est une estimation de la marée, pas un annuaire officiel.
- `502` si Open-Meteo est en erreur ou injoignable.
- `webcam` : `true` si la variable `WINDY_API_KEY` existe, donc si `GET /api/webcam` peut répondre.

### `GET /api/webcam?latitude=43.48&longitude=-1.57` : webcam la plus proche

Appelée seulement quand le surfeur touche « Voir la webcam ». Si `WINDY_API_KEY`
existe, la fonction interroge l'API Webcams de Windy (30 km autour du spot) et
garde la webcam la plus proche. Réponse en cache 5 minutes : les adresses d'image
de Windy expirent au bout de 10 minutes.

```json
{
  "webcam": {
    "titre": "Biarritz : Côte des Basques",
    "image": "https://imgproxy.windy.com/…/preview.jpg",
    "largeur": 400,
    "hauteur": 224,
    "lien": "https://www.windy.com/webcams/1234567890"
  }
}
```

- `webcam` vaut `null` sans clé, ou si aucune webcam n'est trouvée.
- `image` et `lien` sont toujours des adresses https de windy.com.
- `400` : position invalide. `502` si Windy est en erreur ou injoignable.

### `POST /api/conseil` : conseil adapté au niveau (page produit)

Corps : `{ "produit_id": "chaussettes-rando", "niveau": "debutant" }`, avec
`niveau` égal à `debutant` ou `expert`.

- `200` : `{ "texte": "…", "source": "ia", "en_cache": false }`.
  - `source` vaut `ia` (API Claude) ou `regles` (moteur de règles).
  - `en_cache` vaut `true` quand le texte vient de la table `conseils_ia`.
- `400` : produit inconnu ou niveau invalide.

Déroulé : lecture du cache par produit et par niveau ; sinon, si
`ANTHROPIC_API_KEY` existe, appel à l'API Claude (modèle `claude-haiku-5-5`,
`max_tokens` 400, texte d'entrée construit côté serveur depuis le catalogue et
limité à 1000 caractères), puis enregistrement en base. Sans clé ou en cas
d'erreur, le moteur de règles répond ; sa réponse n'est pas enregistrée.
Une base injoignable ne bloque pas le conseil : on saute le cache. Une réponse
de Claude refusée ou coupée par la limite de jetons compte comme une erreur.

### `POST /api/saisie` : remplir Ma session à partir d'un récit

Corps : `{ "texte": "Session à la Gravière, 1h30, beaucoup de mousse." }`,
avec `texte` non vide et de 500 caractères au plus.

- `200` : `{ "champs": { "ville": "Hossegor", "spot": "La Gravière", "duree_minutes": 90 }, "source": "ia" }`.
  - `champs` ne contient que les champs reconnus, au format de l'objet
    `session` : `ville`, `spot`, `date_session`, `heure_debut`, `heure_fin`,
    `activite`, les compteurs, `produits`, `produit_autre`, `pollutions`,
    `symptomes`, `observations`, plus `duree_minutes` (entier, 1 à 1439),
    que le formulaire convertit en heure de début. Jamais `pseudo` ni les
    coordonnées.
  - `source` vaut `ia` (API Claude) ou `regles` (repli sans IA).
- `400` : `texte` absent, vide ou trop long (`champs.texte`).

Déroulé : si `ANTHROPIC_API_KEY` existe, appel à l'API Claude (modèle
`claude-haiku-5-5`, `max_tokens` 300) avec une consigne qui liste les champs,
les valeurs permises (`ACTIVITES`, `PRODUITS`, `POLLUTIONS`, `SYMPTOMES`,
`COMPTEURS`) et les spots de `src/donnees/spots.js`. Sa réponse doit être un
objet JSON. Sans clé, en cas d'erreur ou sans JSON lisible : repli sans IA,
qui reconnaît un spot ou une ville de la liste, une durée (« 1h30 »,
« 45 min », « une heure et demie ») ou des heures (« de 8h à 9h30 »).
Dans les deux cas, chaque champ passe par `validerChampsPartiels`
(`partage/session.js`) : un champ inconnu ou invalide est retiré. Le récit
n'est ni gardé en base ni journalisé. Le formulaire est seulement
prérempli : rien n'est enregistré avant « Enregistrer ma session ».
