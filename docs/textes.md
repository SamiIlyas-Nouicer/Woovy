# Woovy : textes de l'interface

Voici tous les textes que l'appli affiche. `src/textes.js` en est la copie exacte,
mot pour mot, et un test le vérifie. Avant de coder un nouvel écran, on écrit
d'abord ses textes ici.

Ton : chaleureux, avec tutoiement et des phrases très courtes. Les formulations
viennent de Rémi et des maquettes.

## Aperçu du lien (index.html)

- **Titre** : Woovy : surfe, note, protège l'océan
- **Description** : Les conditions de ton spot, ta session en 30 secondes, et un coup de main pour la qualité de l'eau.

## Général

| Clé | Texte |
|---|---|
| `appli.nom` | Woovy |
| `appli.accroche` | Surfe. Note. Protège l’océan. |
| `appli.chargement` | Chargement… |
| `appli.erreur` | Un souci est survenu. Réessaie dans un instant. |
| `appli.reessayer` | Réessayer |
| `appli.aller_au_contenu` | Aller au contenu |

## Navigation

| Clé | Texte |
|---|---|
| `nav.libelle` | Navigation principale |
| `nav.conditions` | Conditions |
| `nav.session` | Ma session |
| `nav.carnet` | Mon carnet |
| `nav.surfrider` | Espace Surfrider |
| `nav.materiel` | Mon matériel |
| `nav.legerete` | Légèreté |

## En-tête

| Clé | Texte |
|---|---|
| `entete.spot` | Spot choisi |

## Pied de page

| Clé | Texte |
|---|---|
| `pied.libelle` | Pied de page |
| `pied.legerete` | Légèreté et mémoire (< 300 Mo) |

## Conditions

| Clé | Texte |
|---|---|
| `conditions.titre` | Conditions |
| `conditions.intro` | Houle, vent et marée de ton spot, au même endroit. Plus besoin de jongler entre cinq sites. |
| `conditions.choix_spot` | Spot |
| `conditions.prevision` | Prévision pour |
| `conditions.hauteur` | Hauteur |
| `conditions.houle` | Houle |
| `conditions.vagues` | Vagues |
| `conditions.periode` | Période |
| `conditions.direction` | Direction |
| `conditions.vent` | Vent |
| `conditions.rafales` | Rafales |
| `conditions.air` | Air |
| `conditions.eau` | Eau |
| `conditions.mer_monte` | Marée montante |
| `conditions.mer_descend` | Marée descendante |
| `conditions.mer_etale` | Mer étale |
| `conditions.pleine_mer` | Pleine mer |
| `conditions.basse_mer` | Basse mer |
| `conditions.vers` | vers {heure} |
| `conditions.courbe_marees` | Courbe des marées |
| `conditions.courbe_libelle` | Niveau de la mer sur les prochaines 24 heures |
| `conditions.maree_aide` | Estimation du niveau de la mer. Ce n’est pas un annuaire officiel des marées. |
| `conditions.non_disponible` | Non disponible |
| `conditions.j_y_vais` | Démarrer ma session |
| `conditions.j_y_vais_aide` | Ouvre « Ma session » avec ton spot déjà choisi. |
| `conditions.materiel` | Ton matériel pour ce spot |
| `conditions.heure_par_heure` | Heure par heure |
| `conditions.maintenant` | Maintenant |
| `conditions.note` | {note} sur 5 |
| `conditions.creneau_titre` | Meilleur créneau |
| `conditions.creneau` | Meilleur créneau aujourd’hui : {debut} – {fin}, {note}/5 |
| `conditions.creneau_aide` | Note indicative, calculée d’après la houle, sa période, le vent et la marée. |
| `conditions.maree_monte` | Marée : monte |
| `conditions.maree_descend` | Marée : descend |
| `conditions.maree_etale` | Marée : étale |
| `conditions.vent_de` | Vent {force}, venant du {direction} |
| `conditions.soleil` | Première lumière {lever}, dernière {coucher} |
| `conditions.uv` | Indice UV {uv} |
| `conditions.uv_rappel` | Crème solaire minérale : protège-toi sans abîmer l’océan |
| `conditions.uv_lien` | Voir la crème dans Mon matériel |
| `conditions.combinaison_titre` | Combinaison conseillée |
| `conditions.combinaison_lien` | Voir la combinaison dans Mon matériel |
| `conditions.combinaisons.short` | Short ou lycra |
| `conditions.combinaisons.shorty` | Shorty 2 mm |
| `conditions.combinaisons.c32` | Combinaison 3/2 |
| `conditions.combinaisons.c43` | Combinaison 4/3 |
| `conditions.combinaisons.c54` | Combinaison 5/4 avec chaussons et gants |
| `conditions.pluie_titre` | Eau après la pluie |
| `conditions.pluie` | Il a beaucoup plu ({mm} mm). Les eaux de pluie peuvent entraîner des pollutions vers la mer, surtout près des embouchures. Évite de boire la tasse, rince-toi après la session et signale ce que tu vois. |
| `conditions.pluie_seuil` | Seuil indicatif de l’équipe : plus de 10 mm en 48 heures. |
| `conditions.pluie_bouton` | Voir la qualité de l’eau |
| `conditions.favori_ajouter` | Ajouter ce spot aux favoris |
| `conditions.favori_retirer` | Retirer ce spot des favoris |
| `conditions.plus_proche` | Spot le plus proche |
| `conditions.position_refusee` | Position indisponible. Choisis ton spot dans la liste. |
| `conditions.source` | Weather data by Open-Meteo.com |
| `conditions.meteo_codes.degage` | Ciel dégagé |
| `conditions.meteo_codes.plutot_degage` | Plutôt dégagé |
| `conditions.meteo_codes.nuageux` | Partiellement nuageux |
| `conditions.meteo_codes.couvert` | Couvert |
| `conditions.meteo_codes.brouillard` | Brouillard |
| `conditions.meteo_codes.bruine` | Bruine |
| `conditions.meteo_codes.pluie` | Pluie |
| `conditions.meteo_codes.neige` | Neige |
| `conditions.meteo_codes.averses` | Averses |
| `conditions.meteo_codes.averses_neige` | Averses de neige |
| `conditions.meteo_codes.orage` | Orage |

## Note ta session (écran « Ma session »)

| Clé | Texte |
|---|---|
| `session.titre` | Note ta session |
| `session.intro` | Note ton temps dans l’eau et aide Surfrider à protéger la qualité de l’eau. |
| `session.identification` | Ma session |
| `session.pseudo` | Pseudo |
| `session.pseudo_aide` | Pas de mot de passe. Garde le même pseudo pour retrouver ton carnet. |
| `session.ville` | Ville |
| `session.spot` | Spot |
| `session.date` | Date |
| `session.heure_debut` | Heure de début de baignade |
| `session.heure_fin` | Heure de fin de baignade |
| `session.duree` | Durée de baignade |
| `session.activite` | Activité |
| `session.frequentation` | Fréquentation sur le spot |
| `session.baigneurs` | Baigneurs |
| `session.pratiquants_nautiques` | Pratiquants nautiques |
| `session.bateaux` | Bateaux |
| `session.bateaux_peche` | De pêche |
| `session.bateaux_loisir` | De loisir |
| `session.bateaux_voile` | À voiles |
| `session.diminuer` | Diminuer |
| `session.augmenter` | Augmenter |
| `session.produits` | Produits utilisés aujourd’hui |
| `session.produit_autre` | Précise le produit |
| `session.pollutions` | Pollution visible |
| `session.symptomes` | Symptômes après la session |
| `session.observations` | Remarques |
| `session.enregistrer` | Enregistrer ma session |
| `session.dicter` | Dicter ma session |
| `session.envoi` | Enregistrement… |
| `session.succes` | Merci ! Ta session est bien envoyée à Surfrider. Chaque réponse aide l’océan. |
| `session.nouvelle` | Enregistrer une autre session |
| `session.erreur_champs` | Vérifie les champs marqués. |
| `session.badge` | 30 sec |
| `session.combien` | Combien de temps ? |
| `session.aujourdhui` | Aujourd’hui |
| `session.qualite_eau` | Qualité de l’eau |
| `session.qualite_eau_aide` | Ce que tu vois part chez Surfrider. |

## Durées rapides

| Clé | Texte |
|---|---|
| `durees.45` | 45 min |
| `durees.60` | 1 h |
| `durees.90` | 1 h 30 |
| `durees.120` | 2 h+ |

## Messages de validation

Messages affichés sous les champs de « Ma session », et renvoyés aussi par l'API.
Le code les lit dans `MESSAGES` de `partage/session.js` (un test le vérifie).

| Clé | Texte |
|---|---|
| `MESSAGES.requis` | Oups, il manque ce champ. |
| `MESSAGES.pseudo` | Ton pseudo doit faire entre 2 et 30 caractères. |
| `MESSAGES.texte_long` | Ce texte est trop long. |
| `MESSAGES.date` | Écris la date au format AAAA-MM-JJ. |
| `MESSAGES.date_future` | La date ne peut pas être dans le futur. |
| `MESSAGES.heure` | Écris l'heure au format HH:MM. |
| `MESSAGES.duree` | L'heure de fin doit être différente de celle de début. |
| `MESSAGES.entier` | Entre un nombre entier positif. |
| `MESSAGES.choix` | Ce choix n'existe pas. |
| `MESSAGES.coordonnee` | Cette coordonnée n'est pas valide. |

## Activités

| Clé | Texte |
|---|---|
| `activites.surf` | Surf |
| `activites.kitesurf` | Kitesurf |
| `activites.bodyboard` | Bodyboard |
| `activites.paddle` | Stand up paddle |
| `activites.planche_a_voile` | Planche à voile |
| `activites.nage` | Nage |
| `activites.autre` | Autre |

## Produits utilisés

| Clé | Texte |
|---|---|
| `produits.creme_solaire` | Crème solaire |
| `produits.parfum_deodorant` | Parfum ou déodorant |
| `produits.creme_hydratante` | Crème hydratante |
| `produits.maquillage` | Maquillage |
| `produits.essence` | Essence |
| `produits.cigarette` | Cigarette |
| `produits.engrais_pesticides` | Engrais / pesticides |
| `produits.peintures` | Peintures |
| `produits.autre` | Autre |

## Pollution visible

| Clé | Texte |
|---|---|
| `pollutions.dechets` | Déchets |
| `pollutions.hydrocarbures` | Hydrocarbures |
| `pollutions.mousse` | Mousse |
| `pollutions.eau_coloree` | Eau colorée |
| `pollutions.odeur` | Odeur |
| `pollutions.algues` | Algues |

## Symptômes

| Clé | Texte |
|---|---|
| `symptomes.otite` | Otite |
| `symptomes.gastro` | Gastro-entérite |
| `symptomes.irritation_peau` | Irritation cutanée |
| `symptomes.irritation_yeux` | Irritation des yeux |

## Mon carnet

| Clé | Texte |
|---|---|
| `carnet.titre` | Mon carnet |
| `carnet.intro` | Retrouve tes sessions et le temps que tu passes dans l’eau. |
| `carnet.voir` | Voir mon carnet |
| `carnet.sans_pseudo` | Entre ton pseudo pour retrouver tes sessions. |
| `carnet.premiere` | Démarrer ma session |
| `carnet.bilan` | Mon bilan |
| `carnet.periode` | Douze derniers mois |
| `carnet.sessions` | Sessions |
| `carnet.temps` | Temps dans l’eau |
| `carnet.spots` | Spots fréquentés |
| `carnet.exposition` | Mon temps dans l’eau par mois |
| `carnet.liste` | Mes sessions |
| `carnet.pollutions` | Pollution vue |
| `carnet.symptomes` | Symptômes |
| `carnet.serie` | Semaines d’affilée |
| `carnet.mois` | Ce mois-ci |
| `carnet.record` | Plus longue session |
| `carnet.favori` | Spot favori |
| `carnet.semaines` | Mes 8 dernières semaines |
| `carnet.semaines_titre` | Minutes dans l’eau par semaine |
| `carnet.exporter` | Exporter mes sessions |
| `carnet.exporter_aide` | Fichier CSV de tes sessions, à ouvrir dans un tableur. |

## Mon matériel

| Clé | Texte |
|---|---|
| `materiel.titre` | Mon matériel |
| `materiel.intro` | Du matériel pour surfer et pour aller au spot : la page s’adapte à chaque produit. |
| `materiel.vitrine.titre` | Les produits |
| `materiel.vitrine.selection` | Sélection Decathlon |
| `materiel.vitrine.photos` | Photos du produit |
| `materiel.vitrine.photo` | Photo {rang} sur {total} |
| `materiel.vitrine.pour_surfer` | Pour surfer |
| `materiel.vitrine.pour_spot` | Pour aller au spot |
| `materiel.vitrine.demo` | Produit et avis de démonstration |
| `materiel.vitrine.illustration` | Illustration : {nature} |
| `materiel.conditions_titre` | Pour quelles conditions ? |
| `materiel.conditions_eau` | Eau de {min} à {max} °C. |
| `materiel.conditions_lien` | Voir les conditions de ton spot |
| `materiel.avis` | avis |
| `materiel.note_sur` | sur 5 |
| `materiel.cote_surf` | Côté surf |
| `materiel.gabarits.lot` | L’essentiel, vendu par lot |
| `materiel.gabarits.technique` | Fiche technique |
| `materiel.gabarits.simple` | L’essentiel |
| `materiel.sections.choix` | Mon choix |
| `materiel.sections.guide` | Guide des tailles |
| `materiel.sections.accessoires` | Accessoires pour ton spot |
| `materiel.sections.seconde_vie` | Seconde Vie et réparabilité |
| `materiel.sections.composants` | Composants et géométrie |
| `materiel.sections.caracteristiques` | Caractéristiques |
| `materiel.sections.atouts` | Points forts |
| `materiel.sections.magasins` | Disponibilité en magasin et à l’atelier |
| `materiel.sections.entretien` | Entretien |
| `materiel.sections.impact` | Impact carbone |
| `materiel.sections.tests` | Tests et garantie |
| `materiel.sections.avis` | Avis clients |
| `materiel.couleur` | Couleur |
| `materiel.taille` | Taille |
| `materiel.indisponible` | indisponible |
| `materiel.lot_de` | Lot de |
| `materiel.unite` | l’unité |
| `materiel.au_lieu_de` | au lieu de |
| `materiel.en_stock` | En stock en ligne |
| `materiel.en_rupture` | Indisponible en ligne |
| `materiel.composition` | Composition |
| `materiel.magasins_aide` | Nombre de magasins où cette taille est en stock, pour l’essayer ou la faire régler à l’atelier. |
| `materiel.colonne_taille` | Taille |
| `materiel.colonne_ligne` | En ligne |
| `materiel.colonne_magasins` | Magasins |
| `materiel.oui` | Oui |
| `materiel.non` | Non |
| `materiel.stockage` | Rangement |
| `materiel.restriction` | À respecter |
| `materiel.notice` | Notice du produit (PDF) |
| `materiel.impact_total` | Total sur le cycle de vie |
| `materiel.impact_unite` | kg CO₂e |
| `materiel.impact_etapes.production` | Production |
| `materiel.impact_etapes.transport` | Transport |
| `materiel.impact_etapes.use` | Utilisation |
| `materiel.impact_etapes.endOfLife` | Fin de vie |
| `materiel.garantie` | Garantie |
| `materiel.ans` | an(s) |
| `materiel.source` | Voir le produit sur decathlon.fr |
| `materiel.guide.question_cm` | Ta taille (en cm) |
| `materiel.guide.question_pointure` | Ta pointure |
| `materiel.guide.aide` | D’après la fiche Decathlon : de {min} à {max}. |
| `materiel.guide.conseil` | Taille conseillée : {taille} |
| `materiel.guide.entre` | Tu es entre {petite} et {grande} : on te conseille la plus petite. |
| `materiel.guide.hors_plage` | Aucune taille de ce produit ne te correspond. Demande conseil en magasin. |
| `materiel.guide.magasins` | Disponible dans {nombre} magasin(s) pour l’essayer. |
| `materiel.guide.choisir` | Choisir la taille {taille} |
| `materiel.guide.deja_choisie` | C’est déjà la taille choisie dans « Mon choix ». |
| `materiel.accessoires.intro` | Ce qui va bien avec ce produit pour aller à ton spot, selon les conditions du moment. |
| `materiel.accessoires.spot` | Spot |
| `materiel.accessoires.sans_conditions` | Conditions indisponibles : voici l’essentiel, sans la météo du jour. |
| `materiel.accessoires.familles` | Des types d’accessoires, à choisir en magasin ou sur decathlon.fr. |
| `materiel.accessoires.regles.porte_planche.nom` | Porte-planche latéral |
| `materiel.accessoires.regles.porte_planche.pourquoi` | La planche reste sur le côté et tes mains sur le cintre. Le vélo supporte {charge} kg au maximum, toi et la planche compris. |
| `materiel.accessoires.regles.antivol.nom` | Antivol |
| `materiel.accessoires.regles.antivol.pourquoi` | Ton vélo reste seul sur le parking pendant toute ta session. |
| `materiel.accessoires.regles.eclairage.nom` | Éclairage avant et arrière |
| `materiel.accessoires.regles.eclairage.pourquoi` | Le soleil se couche vers {heure} h : tu rentreras de nuit. |
| `materiel.accessoires.regles.eclairage_fourni.nom` | Éclairage livré avec le vélo |
| `materiel.accessoires.regles.eclairage_fourni.pourquoi` | Le soleil se couche vers {heure} h : installe-le avant de partir, tu rentreras de nuit. |
| `materiel.accessoires.regles.garde_boue.nom` | Garde-boue |
| `materiel.accessoires.regles.garde_boue.pourquoi` | Il pleut sur le spot : la route du retour sera mouillée. |
| `materiel.accessoires.regles.gants.nom` | Gants et coupe-vent |
| `materiel.accessoires.regles.gants.pourquoi` | Il fait {air} °C et le vent souffle à {vent} nœuds : tu rentres mouillé, et le froid se sent vite. |
| `materiel.accessoires.regles.anti_corrosion.nom` | Lubrifiant anti-corrosion |
| `materiel.accessoires.regles.anti_corrosion.pourquoi` | La fiche d’entretien met en garde contre l’air salin, et ton spot est au bord de la mer. |
| `materiel.accessoires.regles.chaussons.nom` | Chaussons en néoprène |
| `materiel.accessoires.regles.chaussons.pourquoi` | L’eau est à {eau} °C : chaussons pendant la session, chaussettes après. |
| `materiel.accessoires.regles.poncho.nom` | Poncho de bain |
| `materiel.accessoires.regles.poncho.pourquoi` | L’air est à {air} °C et l’eau à {eau} °C : change-toi au chaud et à l’abri. |
| `materiel.accessoires.regles.sac_etanche.nom` | Sac étanche |
| `materiel.accessoires.regles.sac_etanche.pourquoi` | Combinaison mouillée d’un côté, affaires sèches de l’autre. |
| `materiel.lecture.titre` | Confort de lecture |
| `materiel.lecture.epuree` | Lecture épurée |
| `materiel.lecture.plus_petit` | Réduire le texte |
| `materiel.lecture.plus_grand` | Agrandir le texte |
| `materiel.lecture.taille` | Texte à {taille} % |
| `materiel.lecture.ecouter` | Écouter le résumé |
| `materiel.lecture.arreter` | Arrêter la lecture |
| `materiel.lecture.resume_nom` | {nom}, de {marque}. |
| `materiel.lecture.resume_prix` | Prix : {prix} en taille {taille}. |
| `materiel.lecture.resume_note` | Noté {note} sur 5 par {avis} clients. |
| `materiel.lecture.resume_atouts` | Points forts : {atouts}. |
| `materiel.lecture.resume_surf` | Côté surf : {surf} |
| `materiel.lecture.resume_conseil` | Conseil pour ton niveau : {texte} |
| `materiel.conseil.titre` | Conseil pour ton niveau |
| `materiel.conseil.niveau` | Ton niveau |
| `materiel.conseil.debutant` | Débutant |
| `materiel.conseil.expert` | Expert |
| `materiel.conseil.invitation` | Choisis ton niveau : on t’explique ce produit avec les mots qui te parlent. |
| `materiel.conseil.source_ia` | Conseil rédigé par l’IA |
| `materiel.conseil.source_regles` | Conseil du moteur de règles |
| `materiel.avis_clients.titre_liste` | Avis classés |
| `materiel.avis_clients.demo` | Avis de démonstration, rédigés par l’équipe Woovy : ce ne sont pas de vrais avis Decathlon. |
| `materiel.avis_clients.tri` | Trier les avis |
| `materiel.avis_clients.tris.niveau` | Pour mon niveau |
| `materiel.avis_clients.tris.recents` | Plus récents |
| `materiel.avis_clients.tris.notes_basses` | Notes basses d’abord |
| `materiel.avis_clients.sans_niveau` | Choisis ton niveau dans « Conseil pour ton niveau » pour voir d’abord les avis qui te concernent. |
| `materiel.avis_clients.recurrents` | Ce qui revient le plus |
| `materiel.avis_clients.recurrent` | {theme} ({nombre}) |
| `materiel.avis_clients.themes.taille` | Taille |
| `materiel.avis_clients.themes.confort` | Confort |
| `materiel.avis_clients.themes.facilite` | Prise en main |
| `materiel.avis_clients.themes.durabilite` | Solidité |
| `materiel.avis_clients.themes.prix` | Prix |
| `materiel.avis_clients.themes.mer` | Bord de mer |
| `materiel.avis_clients.note` | {note} sur 5 |
| `materiel.avis_clients.auteurs.debutant` | Surfeur débutant |
| `materiel.avis_clients.auteurs.expert` | Surfeur confirmé |
| `materiel.avis_clients.pourquoi` | Pourquoi ici : {raisons}. |
| `materiel.avis_clients.raisons.facilite` | parle de la prise en main |
| `materiel.avis_clients.raisons.taille` | parle de la taille |
| `materiel.avis_clients.raisons.confort` | parle du confort |
| `materiel.avis_clients.raisons.technique` | détails techniques |
| `materiel.avis_clients.raisons.durabilite` | parle de la solidité |
| `materiel.avis_clients.raisons.auteur` | auteur de ton niveau |
| `materiel.avis_clients.raisons.mer` | vécu en bord de mer |
| `materiel.avis_clients.raisons.recent` | avis récent |
| `materiel.seconde_vie.indice` | Indice de durabilité Woovy : {remplis} critères sur {total} |
| `materiel.seconde_vie.indice_aide` | Calculé par Woovy à partir de la fiche du produit. Ce n’est pas l’indice officiel de réparabilité. |
| `materiel.seconde_vie.rempli` | oui |
| `materiel.seconde_vie.manquant` | non |
| `materiel.seconde_vie.criteres.notice` | Notice de montage et d’entretien en ligne |
| `materiel.seconde_vie.criteres.pieces` | Composants décrits un par un ({nombre}) : faciles à retrouver |
| `materiel.seconde_vie.criteres.atelier` | Réglage et réparation en atelier Decathlon |
| `materiel.seconde_vie.criteres.garantie` | Garantie d’au moins 2 ans (ici : {annees} an(s)) |
| `materiel.seconde_vie.criteres.entretien` | Conseils d’entretien fournis |
| `materiel.seconde_vie.carbone` | Le garder longtemps réduit son poids carbone par année d’usage : |
| `materiel.seconde_vie.carbone_ligne` | Gardé {annees} an(s) : {kg} kg CO₂e par an |
| `materiel.seconde_vie.gestes` | Pour le faire durer |
| `materiel.seconde_vie.gestes_liste.lavage` | Ne dépasse pas {temperature} °C au lavage, comme l’indique l’étiquette. |
| `materiel.seconde_vie.gestes_liste.rincage` | Rince à l’eau douce après chaque sortie en bord de mer. |
| `materiel.seconde_vie.gestes_liste.restriction` | {texte} |
| `materiel.seconde_vie.gestes_liste.occasion` | Tu ne l’utilises plus ? Le programme Seconde Vie de Decathlon reprend et revend le matériel d’occasion. |

## Espace Surfrider

| Clé | Texte |
|---|---|
| `surfrider.titre` | Espace Surfrider |
| `surfrider.intro` | Les sessions et la qualité de l’eau, suivies sur tout le littoral. |
| `surfrider.chiffres` | En chiffres |
| `surfrider.sessions` | Sessions |
| `surfrider.du_au` | Du {du} au {au} |
| `surfrider.heures` | Heures à l’eau |
| `surfrider.tuile_signalements` | Signalements |
| `surfrider.tuile_symptomes` | Symptômes |
| `surfrider.filtre_periode` | Période |
| `surfrider.periodes.30j` | 30 derniers jours |
| `surfrider.periodes.3m` | 3 derniers mois |
| `surfrider.periodes.12m` | 12 derniers mois |
| `surfrider.par_semaine` | Sessions par semaine |
| `surfrider.huit_semaines` | Les huit dernières semaines de la période. |
| `surfrider.temps_moyen` | Temps moyen à l’eau |
| `surfrider.temps_moyen_aide` | En minutes par session, sur les huit dernières semaines. |
| `surfrider.graphique_libelle` | {titre}, semaine par semaine. {valeurs} |
| `surfrider.derniers_signalements` | Derniers signalements |
| `surfrider.constat` | Constat |
| `surfrider.date` | Date |
| `surfrider.aucune_session` | Pas encore de données pour cette période. |
| `surfrider.carte` | Carte du littoral |
| `surfrider.carte_aide` | Plus le cercle est grand, plus le temps d’exposition cumulé sur ce spot est long. |
| `surfrider.carte_libelle` | Carte des spots fréquentés |
| `surfrider.carte_chargement` | Chargement de la carte… |
| `surfrider.sans_position` | Spots sans position connue : |
| `surfrider.exposition` | Temps d’exposition par mois |
| `surfrider.choix_spot` | Spot |
| `surfrider.tous_spots` | Tous les spots |
| `surfrider.tableau` | Voir les données en tableau |
| `surfrider.mois` | Mois |
| `surfrider.temps` | Temps d’exposition |
| `surfrider.signalements_aide` | Les 50 plus récents, toutes périodes confondues. |
| `surfrider.aucun_signalement` | Aucune pollution signalée pour l’instant. |
| `surfrider.export` | Exporter en CSV |
| `surfrider.export_aide` | Toutes les sessions depuis le début, dans un fichier que ton tableur sait ouvrir. |

## Légèreté et mémoire

| Clé | Texte |
|---|---|
| `legerete.titre` | Légèreté et mémoire |
| `legerete.intro` | Woovy est conçu pour rester très en dessous de la limite de 300 Mo de mémoire, sur téléphone comme sur ordinateur. |
| `legerete.budget_titre` | Budget mémoire |
| `legerete.limite` | Limite Red Bull |
| `legerete.pic_mesure` | Pic Chrome mesuré |
| `legerete.socle` | Socle JS initial (gzip) |
| `legerete.non_mesure` | Non mesuré |
| `legerete.techniques_titre` | Techniques appliquées dans le code |
| `legerete.mesures_titre` | Mesures par écran |
| `legerete.mesures_aide` | Tailles issues du build de production et relevés mémoire de Chrome (Maj+Échap), archivés dans docs/memoire.md. |
| `legerete.colonne_ecran` | Écran |
| `legerete.colonne_memoire` | Mémoire Chrome |
| `legerete.colonne_bundle` | Chunk (gzip) |
| `legerete.colonne_budget` | Part des 300 Mo |

## Textes des maquettes pas encore dans l'appli

Ce sont les textes de Rémi pour des écrans ou des éléments que le code n'affiche
pas encore. Chacun recevra une clé au moment où l'écran sera codé. Les maquettes
montrent des noms et des chiffres de démonstration : ils ne sont pas repris ici
et ne doivent jamais passer pour réels. Les `{…}` sont remplacés par de vraies
valeurs.

### Identité

- **Sous-titre** : Tes sessions, les conditions du spot, et un coup de main pour l'eau que tu aimes.

### Écrans d'accueil

| # | Titre | Texte | Bouton |
|---|---|---|---|
| 1 | Les conditions, au même endroit | Houle, vent et marée de ton spot, au même endroit. Plus besoin de jongler entre cinq sites. | Suivant |
| 2 | Ta session en 30 secondes | Un tap au départ, un tap à la fin. On remplit le reste pour toi. | Suivant |
| 3 | Ensemble pour l'eau | Ce que tu notes aide Surfrider à protéger la qualité de l'eau, toute l'année. | Commencer |

Lien en haut à droite : **Passer**

### Note ta session

- **Badge** : 30 sec
- **Durée rapide** (repère : Aujourd'hui) : 45m • 1h00 • 1h30 • 2h+
- **Comment étaient les vagues ?** Petites • Propres • Puissantes • Brouillon
- **Qualité de l'eau** (sous-titre : Envoi direct à Surfrider) : Eau claire • Algues • Déchets • Odeur • Mousse • Hydrocarbures
- **Interrupteur** : Partager ce relevé avec Surfrider
- **Plus de détails (facultatif)**
- **Section dépliée « Produits »** : le titre de référence est « Produits utilisés aujourd'hui » (`session.produits`). La maquette affiche encore « Produits avant la session » : il faut la corriger dans Stitch.
- **Symptôme** : Aucun
- **Consentement** : Tes réponses sont partagées de façon anonyme avec Surfrider. Les symptômes sont des données de santé : on ne les envoie qu'avec ton accord.

### Conditions

- **Badge** : Qualité de l'eau
- **Résumé généré selon les conditions** (exemple) : Houle propre d'ouest et vent léger offshore. Fonce à l'eau !
- **Cartes** : Hauteur • Période • Vent • Eau
- **Marées** : Courbe des marées • Coeff
- **Webcam** : Webcam en direct
- **Mise à jour** : Mis à jour il y a {minutes} min

### Qualité de l'eau

- **Titre** : Qualité de l'eau
- **Badge** : Surfrider
- **Intro** : Signale ce que tu vois sur le spot pour protéger l'océan.
- **Résumé** : {n} relevés cette semaine • {x} % eau claire sur ce spot
- **Question** : Qu'est-ce que tu vois ? Eau claire • Algues • Déchets • Odeur • Mousse • Hydrocarbures
- **Intensité** : Faible • Modérée • Forte
- **Détail rapide (optionnel)** : exemple de saisie « Ex : plastique près de la digue sud »
- **Bouton** : Envoyer à Surfrider
- **Liste** : Derniers relevés (badges : Vérifié, Faible)

### Espace Surfrider

- **Sous-titre** : Tableau ONG
- **Filtres** : Spot (Tous les spots) • Période (30 derniers jours)
- **Compteurs** : Sessions • Heures à l'eau • Signalements • Symptômes
- **Blocs** : Sessions par semaine • Temps moyen à l'eau • Derniers signalements (Spot, Constat, Date)
- **Sans données pour un filtre** : Pas encore de données pour ce filtre. Essaie une autre période.

### Écran vide « Aucune session »

- **Titre** : Aucune session pour l'instant
- **Texte de la maquette** : Note ta première session pour suivre tes sorties et tes défis.
- **Bouton de la maquette** : Note ta première session
- **Fait** : l'écran vide de l'appli utilise `vide.texte` (« Ta première vague t’attend : démarre une session et elle apparaîtra ici. ») et `vide.bouton` (« Note ta première session »). L'appli n'a pas de « défis » : reprends dans la maquette le texte et le bouton du code.

### Connexion (maquette, pas encore dans l'appli)

- **Titre** : Connexion
- **Champs** : Adresse e-mail • Mot de passe (icône afficher / masquer)
- **Bouton** : Se connecter
- **Lien** : Mot de passe oublié ?
- **Bas de page** : Pas encore de compte ? **Créer un compte**
- Sans barre de navigation.

### Créer un compte (maquette, pas encore dans l'appli)

- **Titre** : Créer un compte
- **Champs** : Prénom • Nom • Adresse e-mail • Mot de passe • Confirmer le mot de passe
- **Case à cocher** : J'accepte les conditions d'utilisation
- **Bouton** : Créer mon compte
- **Bas de page** : Déjà un compte ? **Se connecter**
- Sans barre de navigation.

### En-tête de compte (prévu, pas encore dans les maquettes)

- **Nom affiché en petit** : {prénom} {nom}
- **Bouton** : Déconnexion
- À afficher sur tous les écrans, sauf l'ouverture, la connexion et la création de compte.
- **Attention** : `session.pseudo_aide` dit « Pas de mot de passe » et le consentement parle de partage « anonyme ». Il faut en discuter avec le Pilote avant de coder les comptes.

### Messages d'erreur

| Cas | Message |
|---|---|
| Pas de réseau | Pas de connexion. On réessaie dès que possible. |
| Envoi impossible | On garde ta session sur ton téléphone et on réessaie plus tard. |
| Conditions indisponibles | Impossible de charger les conditions pour le moment. Réessaie dans un instant. |
| Webcam indisponible | La webcam ne répond pas pour le moment. |
| Consentement manquant | Coche la case pour envoyer ton relevé à Surfrider. |
| Export impossible | L'export n'a pas fonctionné. Réessaie dans un instant. |

### Carte de session à partager

- **Ligne 1** : Je surfe à {spot}
- **Ligne 2** : {durée} dans l'eau • {date}
- **Signature** : Je prends soin de l'eau avec Woovy
- **Bouton** : Partager ma session

### Page d'aide et QR code

- **Titre** : Besoin d'aide ?
- **Texte** : Scanne ce code pour retrouver Woovy sur ton téléphone.
- **Astuce** : Sur iPhone, ouvre Woovy dans Safari, puis choisis « Sur l'écran d'accueil ». Sur Android, choisis « Installer l'application ».

## Brandak et responsive

Écran d'ouverture, écran vide, page d'aide avec le QR code et emplacements
ajoutés pour l'affichage sur ordinateur. Ces textes remplacent, dans l'appli,
ceux des maquettes « Écran vide » et « Page d'aide et QR code » ci-dessus.
L'accroche de l'écran d'ouverture reste `appli.accroche`.

| Clé | Texte |
|---|---|
| `ouverture.passer` | Passer |
| `vide.titre` | Aucune session pour l’instant |
| `vide.texte` | Ta première vague t’attend : démarre une session et elle apparaîtra ici. |
| `vide.bouton` | Note ta première session |
| `aide.titre` | Besoin d’aide ? |
| `aide.texte` | Scanne ce code pour retrouver Woovy sur ton téléphone. |
| `aide.qr` | QR code qui ouvre le site woovy.vercel.app |
| `aide.astuce` | Sur iPhone, ouvre Woovy dans Safari, puis « Sur l’écran d’accueil ». Sur Android, choisis « Installer l’application ». |
| `webcam.titre` | Webcam en direct |
| `webcam.texte` | Emplacement réservé à la webcam du spot. Elle arrive bientôt. |
| `webcam.voir` | Voir la webcam |
| `webcam.alt` | Webcam : {titre} |
| `webcam.lien` | Voir sur Windy |
| `webcam.indisponible` | La webcam ne répond pas pour le moment. |
| `details.titre` | Plus de détails (facultatif) |
| `recapitulatif.titre` | Ta session en cours |
| `recapitulatif.spot_vide` | Spot à choisir |
| `recapitulatif.duree_vide` | Durée à choisir |
| `recapitulatif.minutes` | {duree} min |
| `recapitulatif.rien` | Rien à signaler |
| `recapitulatif.apercu` | Aperçu de la carte à partager |

## Qualité de l'eau (écran)

| Clé | Texte |
|---|---|
| `eau.titre` | Qualité de l’eau |
| `eau.badge` | Surfrider |
| `eau.intro` | Signale ce que tu observes sur le spot pour protéger l’océan. |
| `eau.resume` | {nombre} relevé(s) récent(s) sur ce spot |
| `eau.signaler` | Signaler ce que je vois |
| `eau.derniers` | Derniers relevés |
| `eau.derniers_aide` | Les 10 plus récents, envoyés par les surfeurs. |

## Carte de session à partager

| Clé | Texte |
|---|---|
| `partage.bouton` | Partager ma session |
| `partage.annonce` | Je surfe à |
| `partage.duree` | {duree} dans l’eau |
| `partage.signature` | Je prends soin de l’eau avec Woovy |
| `partage.titre` | Ma session avec Woovy |
| `partage.telechargee` | Carte enregistrée dans tes téléchargements. |
| `partage.erreur` | Le partage n’a pas marché. Réessaie dans un instant. |

## Raconte ta session

En haut de Ma session. Le surfeur raconte sa session en quelques mots, à la voix
ou au clavier ; Woovy préremplit le formulaire sans l'envoyer.

| Clé | Texte |
|---|---|
| `raconte.titre` | Raconte ta session |
| `raconte.intro` | Le spot, la durée, ce que tu as vu : on remplit le formulaire pour toi. |
| `raconte.libelle` | Ta session en quelques mots |
| `raconte.exemple` | Ex. : La Gravière, 1h30, un peu de mousse sur l’eau. |
| `raconte.astuce` | Utilise le micro de ton clavier. |
| `raconte.bouton` | Remplir pour moi |
| `raconte.envoi` | Remplissage… |
| `raconte.confidentialite` | Ton texte sert seulement à remplir le formulaire : il n’est pas gardé. |
| `raconte.remplis` | Champs remplis : {champs}. Vérifie-les, puis enregistre ta session. |
| `raconte.sans_ia` | Remplissage simple, sans IA. |
| `raconte.rien` | Aucun champ reconnu. Ajoute le spot ou la durée, par exemple. |
| `raconte.erreur` | Le remplissage n’a pas marché. Remplis le formulaire à la main ou réessaie. |
| `raconte.bateaux_peche` | Bateaux de pêche |
| `raconte.bateaux_loisir` | Bateaux de loisir |
| `raconte.bateaux_voile` | Bateaux à voiles |
