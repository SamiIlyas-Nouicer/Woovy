# Woovy – Design

Maquette mobile de l'app Woovy : suivi des sessions de surf + signalement de la qualité de l'eau, en lien avec Surfrider.
Fichiers : `Woovy_Design.fig` (source Figma), `Woovy_Design.png` (aperçu).

## Écrans (8)

| # | Écran | Rôle |
|---|-------|------|
| 1 | Note ta session | Enregistrer une session en 30 sec |
| 2 | Conditions | Météo/mer du spot |
| 3 | Qualité de l'eau | Signaler une pollution |
| 4 | Espace Surfrider | Tableau de bord ONG |
| 5 | Note ta session (détails) | Formulaire complet déplié |
| 6 | État vide | Aucune session |
| 7 | Connexion | Login |
| 8 | Créer un compte | Inscription |

## Fonctionnalités

**Session**
- Durée : 45m / 1h00 / 1h30 / 2h+
- État des vagues : Petites / Propres / Puissantes / Brouillon
- Qualité de l'eau : Eau claire / Algues / Déchets / Odeur / Mousse / Hydrocarbures
- Case "Partager ce relevé avec Surfrider"
- Section facultative : fréquentation du spot (baigneurs, nautiques, bateaux pêche/loisir/voiles), produits utilisés avant, symptômes après (Otite, Gastro, Irritation, Aucun)
- Bouton Enregistrer ma session

**Conditions**
- Hauteur, période, vent, température de l'eau
- Courbe des marées (pleine mer / basse mer, coeff)
- Webcam en direct
- Bouton Démarrer ma session

**Qualité de l'eau**
- Compteur de relevés de la semaine
- Choix du constat + intensité (Faible / Modérée / Forte) + détail libre
- Envoi à Surfrider
- Liste des derniers relevés (avec badge Vérifié)

**Espace Surfrider (ONG)**
- Filtres spot + période
- Stats : sessions, heures à l'eau, signalements, symptômes
- Carte du littoral avec zones de pollution
- Graphiques : sessions par semaine, temps moyen à l'eau
- Tableau des derniers signalements
- Export CSV

**Compte**
- Connexion (email, mot de passe, mot de passe oublié)
- Inscription (prénom, nom, email, mot de passe + confirmation, CGU)

## Navigation

- Header : logo Woovy + sélecteur de spot (Côte des Basques)
- Tab bar 3 onglets : **Conditions** / **Session** / **Surfrider**
- Onglet actif = pill violette

## Style

- Fond bleu très clair, cartes blanches arrondies
- Violet = actions principales (boutons, onglet actif)
- Jaune = sélection / badges / mise en avant
- Cyan = sélection côté eau et conditions
- Police sans-serif ronde, titres en gras
- Icônes simples en trait, boutons en pilules
- Ton : tutoiement, court, direct