# Base de données

Postgres chez Supabase. Seules les fonctions de `api/` y accèdent, avec la clé
secrète (`SUPABASE_SECRET_KEY`). La sécurité par ligne est activée sans aucune
règle d'accès : la clé publique ne peut donc rien lire ni écrire.

## Création des tables

À exécuter une fois dans l'éditeur SQL de Supabase.

```sql
create table sessions (
  id uuid primary key default gen_random_uuid(),
  cree_le timestamptz not null default now(),
  pseudo text not null check (char_length(pseudo) between 2 and 30),
  ville text not null check (char_length(ville) between 1 and 80),
  spot text not null check (char_length(spot) between 1 and 80),
  latitude double precision check (latitude between -90 and 90),
  longitude double precision check (longitude between -180 and 180),
  date_session date not null,
  heure_debut time not null,
  heure_fin time not null,
  duree_minutes integer not null check (duree_minutes between 1 and 1439),
  activite text not null default 'surf',
  baigneurs integer not null default 0 check (baigneurs between 0 and 9999),
  pratiquants_nautiques integer not null default 0 check (pratiquants_nautiques between 0 and 9999),
  bateaux_peche integer not null default 0 check (bateaux_peche between 0 and 999),
  bateaux_loisir integer not null default 0 check (bateaux_loisir between 0 and 999),
  bateaux_voile integer not null default 0 check (bateaux_voile between 0 and 999),
  produits text[] not null default '{}',
  produit_autre text check (char_length(produit_autre) <= 80),
  pollutions text[] not null default '{}',
  symptomes text[] not null default '{}',
  observations text check (char_length(observations) <= 500)
);

create index sessions_pseudo_date on sessions (pseudo, date_session desc);
create index sessions_date on sessions (date_session);

create table conseils_ia (
  produit_id text not null,
  niveau text not null check (niveau in ('debutant', 'expert')),
  texte text not null,
  modele text not null,
  cree_le timestamptz not null default now(),
  primary key (produit_id, niveau)
);

alter table sessions enable row level security;
alter table conseils_ia enable row level security;

-- Droits de la clé secrète : les nouveaux projets Supabase ne les donnent plus
-- d'office. Sans eux, l'API reçoit « permission denied for table sessions ».
grant select, insert on public.sessions to service_role;
grant select, insert on public.conseils_ia to service_role;
```

## Correspondance avec la fiche Surfrider

| Donnée du sujet | Colonne |
|---|---|
| Ville | `ville` |
| Spot | `spot` (+ `latitude`, `longitude` pour la carte) |
| Nom du Waterman | `pseudo` |
| Date | `date_session` |
| Heure début baignade | `heure_debut` |
| Heure fin baignade | `heure_fin` |
| Durée de baignade (hh:mm) | `duree_minutes` |
| Baigneurs (nombre de) | `baigneurs` |
| Pratiquants d'activités nautiques (nombre de) | `pratiquants_nautiques` |
| Bateaux de pêche, de loisir, à voiles | `bateaux_peche`, `bateaux_loisir`, `bateaux_voile` |
| Produits utilisés dans la journée | `produits`, `produit_autre` |

Ajouts de l'équipe, pour les « observations sur le milieu » demandées par le
sujet : `activite`, `pollutions`, `symptomes` (otites, gastro-entérites et
irritations citées dans le contexte du sujet), `observations`.

Les valeurs permises pour `activite`, `produits`, `pollutions` et `symptomes` sont
définies dans `partage/session.js` (voir [api.md](api.md)) : une nouvelle valeur
ne demande aucune migration.

## Table `conseils_ia`

Une ligne par produit et par niveau : c'est le cache des réponses de l'API
Claude pour la page produit. La vider force un nouvel appel.
