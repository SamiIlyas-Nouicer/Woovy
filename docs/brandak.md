# Designs Brandak dans Woovy

Cinq designs, pas plus : la grille récompense la pertinence, pas la quantité.
Tous les fichiers sont dans `package_design/Brandak/`, légers (moins de 300 Ko) et aux couleurs exactes du pack.

## Couleurs du pack (respectées exactement)

- #7E64E8 (violet ; noté « bleu ciel » dans la checklist de l'équipe)
- #60DCFB (bleu clair)
- #FBE265 (jaune orange)

Neutres uniquement pour le texte et le fond : blanc et indigo très sombre (#1B1B3A).

## Les 5 designs

| # | Fichier | Emplacement dans l'appli | Raison |
|---|---|---|---|
| 1 | `ecran_ouverture_woovy.png` | Écran d'accueil | Premier contact : le logo sur fond violet pose l'ambiance océan et l'accroche « Surfe. Note. Protège l'océan. » donne envie de continuer. |
| 2 | `ecran_vide_woovy.svg` (et `.png`) | Écran vide de Mon carnet | Un écran vide est un moment faible : le design le rend accueillant (soleil, vagues, logo) et pousse à démarrer une première session. |
| 3 | `apercu_lien_woovy.png` (1200 × 630 px) | Image d'aperçu du lien | C'est la première image vue quand Woovy est partagé : nom, accroche et logo reconnaissables d'un coup d'œil. |
| 4 | `qr_aide_woovy.png` | QR code sur la page d'aide | Permet d'installer ou de retrouver Woovy sur le téléphone, en gardant l'identité visuelle. |
| 5 | `carte_session_woovy.png` | Carte de session à partager | Voir le détournement ci-dessous. |

**QR code final** : `qr_aide_woovy.png` ouvre https://woovy.vercel.app (vérifié avec un lecteur de QR code), sur la page « Besoin d'aide ? ».

## Le détournement : la carte de session

La carte « Je participe à… » du pack garde son principe (une phrase d'annonce, un lieu en grand, des repères en pastilles), mais elle n'annonce plus un événement.
Elle devient la **carte de session à partager** :

- « Je surfe à » + le spot, en jaune #FBE265
- Pastilles : durée (« 1h30 dans l'eau ») et date (« 04/12 »)
- Signature : « Je prends soin de l'eau avec Woovy »
- Bouton dans l'appli : « Partager ma session »

Pourquoi c'est pertinent : le surfeur partage sa session comme un coureur partage son parcours.
Chaque carte partagée fait connaître Woovy et la cause de Surfrider, sans effort pour l'utilisateur.
Dans l'appli, le spot, la durée et la date viennent de la session enregistrée. Les valeurs de la carte fournie (Côte des Basques, 1h30, 04/12) sont des données de démonstration.

## Autres fichiers livrés

- `logo_app_woovy.jpg` : icône de l'appli. Le carré bleu reste visible dans l'icône arrondie : correct comme rendu, mais des icônes rondes 192 × 192 et 512 × 512 (installation de l'appli) sont à générer.
- `logo_pages_woovy.jpg` : logo rond sur fond #7E64E8, pour les pages
- `Woovy_Design.png` : maquettes des 8 écrans (dans `docs/design/`) : Note ta session (repliée et dépliée), Conditions, Qualité de l'eau, Espace Surfrider, écran vide, Connexion, Créer un compte
- `Woovy_Design.fig` : sources des maquettes (facultatif)

## Fichiers volontairement non utilisés

- `opening_app_screen_woovy.jpg` / `.png` : le fond turquoise n'est pas dans le pack Brandak. Remplacé par `ecran_ouverture_woovy.png`.
- `logo_pages_woovy.png` : le cercle intérieur est déformé sur les bords. On utilise la version `.jpg`.
- Ancienne version des maquettes (3 écrans) : textes périmés.

## Captures

Captures prises sur le site en ligne (https://woovy.vercel.app) le 4 décembre vers 6 h 40. Elles sont jointes au dépôt du défi (dossier « captures » des rendus), pas dans ce dépôt Git. Si l'appli change, elles sont à refaire : une capture doit montrer l'appli telle qu'elle est en ligne.

| Fichier | Écran | Design montré |
|---|---|---|
| `1-ecran-ouverture.jpg` | Écran d'ouverture | `ecran_ouverture_woovy.png` |
| `2-ecran-vide-mon-carnet.jpg` | Mon carnet, sans session | `ecran_vide_woovy.svg` |
| `3-aide-qr-code.jpg` | Page « Besoin d'aide ? » | `qr_aide_woovy.png` |
| `4-conditions-webcam.jpg` | Conditions, webcam du spot ouverte | Thème du pack (couleurs et cartes) |
| `5-carte-de-session-pc.jpg` | Carte de session à partager, aperçu sur PC | `carte_session_woovy.png` (le détournement) |
| `6-apercu-du-lien.png` | Aperçu du lien partagé | `apercu_lien_woovy.png` |
