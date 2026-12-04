# Phrases reformulées à reporter dans le code

Pour chaque ligne, Didier change **le même texte aux trois endroits** : `src/textes.js` (ou `MESSAGES` dans `partage/session.js` pour les clés `MESSAGES.*`), `docs/textes.md` et, pour la ligne « Aperçu du lien », `index.html`. Sinon le test de vérification échoue.

À faire seulement s'il reste du temps avant le gel du code : c'est du confort de lecture, pas une fonctionnalité.

## Aperçu du lien (index.html et docs/textes.md)

- **Ancien** : Les conditions de ton spot, ta session en 30 secondes, et ton aide pour la qualité de l'eau.
- **Nouveau** : Les conditions de ton spot, ta session en 30 secondes, et un coup de main pour la qualité de l'eau.

## Textes de l'interface (41 clés)

| Clé | Ancien texte | Nouveau texte |
|---|---|---|
| `appli.erreur` | Une erreur est survenue. Réessaie dans un instant. | Un souci est survenu. Réessaie dans un instant. |
| `conditions.intro` | Houle, vent et marée de ton spot. Fini de jongler entre cinq sites. | Houle, vent et marée de ton spot, au même endroit. Plus besoin de jongler entre cinq sites. |
| `conditions.maree_aide` | Estimation du niveau de la mer, pas un annuaire des marées officiel. | Estimation du niveau de la mer. Ce n’est pas un annuaire officiel des marées. |
| `conditions.j_y_vais_aide` | Ouvre « Ma session » avec ce spot déjà rempli. | Ouvre « Ma session » avec ton spot déjà choisi. |
| `session.intro` | Enregistre ton temps à l’eau et aide Surfrider à protéger la qualité de l’eau. | Note ton temps dans l’eau et aide Surfrider à protéger la qualité de l’eau. |
| `session.pseudo_aide` | Sans mot de passe. Garde le même pour retrouver ton carnet. | Pas de mot de passe. Garde le même pseudo pour retrouver ton carnet. |
| `session.succes` | Merci ! Ta session est envoyée à Surfrider. Chaque réponse compte pour l’océan. | Merci ! Ta session est bien envoyée à Surfrider. Chaque réponse aide l’océan. |
| `session.erreur_champs` | Vérifie les champs signalés. | Vérifie les champs marqués. |
| `MESSAGES.pseudo` | Le pseudo doit compter entre 2 et 30 caractères. | Ton pseudo doit faire entre 2 et 30 caractères. |
| `MESSAGES.date` | Date attendue au format AAAA-MM-JJ. | Écris la date au format AAAA-MM-JJ. |
| `MESSAGES.heure` | Heure attendue au format HH:MM. | Écris l'heure au format HH:MM. |
| `MESSAGES.duree` | L'heure de fin doit être différente de l'heure de début. | L'heure de fin doit être différente de celle de début. |
| `MESSAGES.entier` | Nombre entier positif attendu. | Entre un nombre entier positif. |
| `MESSAGES.choix` | Choix non reconnu. | Ce choix n'existe pas. |
| `MESSAGES.coordonnee` | Coordonnée invalide. | Cette coordonnée n'est pas valide. |
| `carnet.intro` | Tes sessions et ton temps passé dans l’eau. | Retrouve tes sessions et le temps que tu passes dans l’eau. |
| `carnet.sans_pseudo` | Indique ton pseudo pour retrouver tes sessions. | Entre ton pseudo pour retrouver tes sessions. |
| `carnet.vide` | Aucune session pour l’instant. Ta première vague t’attend. Démarre une session pour la noter ici. | Aucune session pour l’instant. Ta première vague t’attend : démarre une session et elle apparaîtra ici. |
| `materiel.intro` | Deux équipements Decathlon autour de la session : la page s’adapte à chaque produit. | Deux équipements Decathlon pour ta session : la page s’adapte à chaque produit. |
| `materiel.magasins_aide` | Nombre de magasins où la taille est disponible, pour l’essayer ou la faire régler à l’atelier. | Nombre de magasins où cette taille est en stock, pour l’essayer ou la faire régler à l’atelier. |
| `materiel.guide.hors_plage` | Aucune taille de ce produit ne correspond. Demande conseil en magasin. | Aucune taille de ce produit ne te correspond. Demande conseil en magasin. |
| `materiel.guide.deja_choisie` | C’est la taille choisie dans « Mon choix ». | C’est déjà la taille choisie dans « Mon choix ». |
| `materiel.accessoires.intro` | Ce qui va bien avec ce produit pour aller à ton spot, d’après les conditions du moment. | Ce qui va bien avec ce produit pour aller à ton spot, selon les conditions du moment. |
| `materiel.accessoires.familles` | Des familles d’accessoires, à choisir en magasin ou sur decathlon.fr. | Des types d’accessoires, à choisir en magasin ou sur decathlon.fr. |
| `materiel.accessoires.regles.porte_planche.pourquoi` | La planche sur le côté, les mains sur le cintre. Charge maximale du vélo : {charge} kg, toi et la planche compris. | La planche reste sur le côté et tes mains sur le cintre. Le vélo supporte {charge} kg au maximum, toi et la planche compris. |
| `materiel.accessoires.regles.antivol.pourquoi` | Le vélo reste seul sur le parking pendant toute ta session. | Ton vélo reste seul sur le parking pendant toute ta session. |
| `materiel.accessoires.regles.eclairage.pourquoi` | Le soleil se couche vers {heure} h : le retour du spot se fera de nuit. | Le soleil se couche vers {heure} h : tu rentreras de nuit. |
| `materiel.accessoires.regles.eclairage_fourni.pourquoi` | Le soleil se couche vers {heure} h : installe-le avant de partir, le retour du spot se fera de nuit. | Le soleil se couche vers {heure} h : installe-le avant de partir, tu rentreras de nuit. |
| `materiel.accessoires.regles.gants.pourquoi` | Air à {air} °C et vent à {vent} nœuds : tu rentres mouillé, le froid se sent vite. | Il fait {air} °C et le vent souffle à {vent} nœuds : tu rentres mouillé, et le froid se sent vite. |
| `materiel.accessoires.regles.chaussons.pourquoi` | Eau à {eau} °C : les chaussons pendant la session, les chaussettes après. | L’eau est à {eau} °C : chaussons pendant la session, chaussettes après. |
| `materiel.accessoires.regles.poncho.pourquoi` | Air à {air} °C, eau à {eau} °C : tu te changes au chaud et à l’abri. | L’air est à {air} °C et l’eau à {eau} °C : change-toi au chaud et à l’abri. |
| `materiel.accessoires.regles.sac_etanche.pourquoi` | La combinaison mouillée d’un côté, les affaires sèches de l’autre. | Combinaison mouillée d’un côté, affaires sèches de l’autre. |
| `materiel.seconde_vie.indice_aide` | Calculé par Woovy d’après la fiche du produit. Ce n’est pas l’indice officiel de réparabilité. | Calculé par Woovy à partir de la fiche du produit. Ce n’est pas l’indice officiel de réparabilité. |
| `materiel.seconde_vie.criteres.pieces` | Composants décrits un par un ({nombre}) : les pièces se retrouvent facilement | Composants décrits un par un ({nombre}) : faciles à retrouver |
| `materiel.seconde_vie.carbone` | Le garder longtemps divise son poids carbone par année d’usage : | Le garder longtemps réduit son poids carbone par année d’usage : |
| `materiel.seconde_vie.gestes_liste.occasion` | Plus utilisé ? Le programme Seconde Vie de Decathlon reprend et revend le matériel d’occasion. | Tu ne l’utilises plus ? Le programme Seconde Vie de Decathlon reprend et revend le matériel d’occasion. |
| `surfrider.intro` | Suivi des sessions et de la qualité de l’eau sur le littoral. | Les sessions et la qualité de l’eau, suivies sur tout le littoral. |
| `surfrider.carte_aide` | Plus le cercle est grand, plus le temps d’exposition cumulé sur le spot est long. | Plus le cercle est grand, plus le temps d’exposition cumulé sur ce spot est long. |
| `surfrider.export_aide` | Toutes les sessions depuis le début, dans un fichier lisible par un tableur. | Toutes les sessions depuis le début, dans un fichier que ton tableur sait ouvrir. |
| `legerete.intro` | Woovy est conçu pour rester largement sous la limite de 300 Mo de mémoire sur téléphone comme sur ordinateur. | Woovy est conçu pour rester très en dessous de la limite de 300 Mo de mémoire, sur téléphone comme sur ordinateur. |
| `legerete.mesures_aide` | Tailles issues du build de production et relevés mémoire Chrome (Maj+Échap) archivés dans docs/memoire.md. | Tailles issues du build de production et relevés mémoire de Chrome (Maj+Échap), archivés dans docs/memoire.md. |

## À changer aussi si le code reprend ces textes plus tard

- Écran d'accueil n° 1 (partie maquettes) : même texte que `conditions.intro`.
- Écran vide (partie maquettes) : même texte que `carnet.vide`.
- Note « Attention » sur les comptes : elle cite `session.pseudo_aide`.
