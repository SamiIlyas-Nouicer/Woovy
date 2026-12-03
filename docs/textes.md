# Textes de l'interface

Référence des textes affichés. Le code les lit dans `src/textes.js`, qui reprend
ce document mot pour mot. On ajoute ici les textes d'un écran avant de le coder.

## Général

| Clé | Texte |
|---|---|
| `appli.nom` | Woovy |
| `appli.accroche` | Ta session en 30 secondes, des données utiles pour l'océan. |
| `appli.chargement` | Chargement… |
| `appli.erreur` | Une erreur est survenue. Réessaie dans un instant. |
| `appli.reessayer` | Réessayer |
| `appli.aller_au_contenu` | Aller au contenu |
| `appli.bientot` | Cet écran arrive bientôt. |

## Navigation

| Clé | Texte |
|---|---|
| `nav.libelle` | Navigation principale |
| `nav.conditions` | Conditions |
| `nav.session` | Ma session |
| `nav.carnet` | Mon carnet |
| `nav.surfrider` | Espace Surfrider |
| `nav.materiel` | Mon matériel |

## Ma session

| Clé | Texte |
|---|---|
| `session.titre` | Ma session |
| `session.intro` | Enregistre ta session : tes observations aident Surfrider à défendre la qualité de l'eau. |
| `session.identification` | Ma session |
| `session.pseudo` | Pseudo |
| `session.pseudo_aide` | Sans mot de passe. Garde le même pour retrouver ton carnet. |
| `session.ville` | Ville |
| `session.spot` | Spot |
| `session.date` | Date |
| `session.heure_debut` | Heure de début de baignade |
| `session.heure_fin` | Heure de fin de baignade |
| `session.duree` | Durée de baignade |
| `session.activite` | Activité |
| `session.frequentation` | Fréquentation du spot |
| `session.baigneurs` | Baigneurs |
| `session.pratiquants_nautiques` | Pratiquants d'activités nautiques |
| `session.bateaux` | Bateaux |
| `session.bateaux_peche` | De pêche |
| `session.bateaux_loisir` | De loisir |
| `session.bateaux_voile` | À voiles |
| `session.diminuer` | Diminuer |
| `session.augmenter` | Augmenter |
| `session.produits` | Produits utilisés dans la journée |
| `session.produit_autre` | Précise le produit |
| `session.milieu` | Observations sur le milieu |
| `session.pollutions` | Pollution visible |
| `session.symptomes` | Symptômes après la session |
| `session.observations` | Remarques |
| `session.enregistrer` | Enregistrer ma session |
| `session.envoi` | Enregistrement… |
| `session.succes` | Session enregistrée. Merci pour l'océan ! |
| `session.nouvelle` | Enregistrer une autre session |
| `session.erreur_champs` | Vérifie les champs signalés. |

### Activités

| Code | Texte |
|---|---|
| `surf` | Surf |
| `kitesurf` | Kitesurf |
| `bodyboard` | Bodyboard |
| `paddle` | Stand up paddle |
| `planche_a_voile` | Planche à voile |
| `nage` | Nage |
| `autre` | Autre |

### Produits

| Code | Texte |
|---|---|
| `creme_solaire` | Crème solaire |
| `parfum_deodorant` | Parfum / Déodorant |
| `creme_hydratante` | Crème hydratante |
| `maquillage` | Maquillage |
| `essence` | Essence |
| `cigarette` | Cigarette |
| `engrais_pesticides` | Engrais / pesticides |
| `peintures` | Peintures |
| `autre` | Autre |

### Pollutions

| Code | Texte |
|---|---|
| `dechets` | Déchets |
| `hydrocarbures` | Hydrocarbures |
| `mousse` | Mousse |
| `eau_coloree` | Eau colorée |
| `odeur` | Mauvaise odeur |
| `algues` | Algues en excès |

### Symptômes

| Code | Texte |
|---|---|
| `otite` | Otite |
| `gastro` | Gastro-entérite |
| `irritation_peau` | Irritation de la peau |
| `irritation_yeux` | Irritation des yeux |

### Messages de validation

| Clé | Texte |
|---|---|
| `validation.requis` | Ce champ est obligatoire. |
| `validation.pseudo` | Le pseudo doit compter entre 2 et 30 caractères. |
| `validation.texte_long` | Ce texte est trop long. |
| `validation.date` | Date attendue au format AAAA-MM-JJ. |
| `validation.date_future` | La date ne peut pas être dans le futur. |
| `validation.heure` | Heure attendue au format HH:MM. |
| `validation.duree` | L'heure de fin doit être différente de l'heure de début. |
| `validation.entier` | Nombre entier positif attendu. |
| `validation.choix` | Choix non reconnu. |
| `validation.coordonnee` | Coordonnée invalide. |

## Messages du serveur

Renvoyés par les routes `/api` dans le champ `erreur`.

| Clé | Texte |
|---|---|
| `http.invalide` | Certains champs sont invalides. |
| `http.methode` | Méthode non prise en charge. |
| `http.interne` | Erreur du serveur. Réessaie dans un instant. |
| `http.limite` | Nombre entier entre 1 et 200 attendu. |

## Conditions, Espace Surfrider, Mon matériel, Mon carnet

À compléter au début de chaque écran (étapes 2 à 5 du plan).

Mention obligatoire partout où des conditions sont affichées :
« Weather data by Open-Meteo.com », avec un lien vers https://open-meteo.com/.
