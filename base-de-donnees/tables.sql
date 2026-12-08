-- Colonnes nécessaires au catalogue, au stockage d’images et à l’administration.
-- Appliquer après 001_tableau_bord.sql et vérifier toute base déjà existante.
begin;

alter table public.categories
  add column if not exists slug text,
  add column if not exists description text,
  add column if not exists image_url text,
  add column if not exists actif boolean not null default true;

alter table public.produits
  add column if not exists reference text,
  add column if not exists image_url text,
  add column if not exists image_chemin text,
  add column if not exists modifie_le timestamptz not null default now();

alter table public.demandes_devis
  add column if not exists secteur text,
  add column if not exists quantite text,
  add column if not exists dimensions text,
  add column if not exists delai text,
  add column if not exists lieu text,
  add column if not exists consentement_donne boolean not null default false;

create table if not exists public.contenu_site (
  id uuid primary key default gen_random_uuid(),
  cle text not null,
  titre text not null,
  contenu text not null,
  publie boolean not null default false,
  cree_le timestamptz not null default now(),
  modifie_le timestamptz not null default now(),
  constraint contenu_site_cle_longueur check (char_length(trim(cle)) between 1 and 80),
  constraint contenu_site_cle_format check (cle ~ '^[a-z0-9-]+$'),
  constraint contenu_site_titre_longueur check (char_length(trim(titre)) between 1 and 160),
  constraint contenu_site_contenu_longueur check (char_length(contenu) <= 12000)
);

alter table public.contenu_site enable row level security;

commit;
