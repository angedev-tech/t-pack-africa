-- Préparation pour un nouveau projet Supabase T-Pack Africa uniquement.
-- À examiner avant exécution : ce script ne doit pas être appliqué à une base
-- existante sans vérifier son schéma et effectuer une sauvegarde.
-- Aucun mot de passe ou clé ne doit figurer dans ce fichier.
begin;

create table public.administrateurs (
  utilisateur_id uuid primary key references auth.users(id) on delete cascade,
  actif boolean not null default true,
  cree_le timestamptz not null default now()
);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(trim(nom)) between 1 and 120),
  cree_le timestamptz not null default now()
);

create table public.produits (
  id uuid primary key default gen_random_uuid(),
  categorie_id uuid references public.categories(id) on delete restrict,
  nom text not null check (char_length(trim(nom)) between 1 and 200),
  description text,
  publie boolean not null default false,
  cree_le timestamptz not null default now()
);

create table public.demandes_devis (
  id uuid primary key default gen_random_uuid(),
  nom text not null check (char_length(trim(nom)) between 1 and 120),
  entreprise text,
  email text not null check (char_length(email) between 3 and 254),
  telephone text,
  produit text,
  message text,
  statut text not null default 'nouveau' check (statut in ('nouveau', 'en_cours', 'traite')),
  cree_le timestamptz not null default now()
);

create index demandes_devis_statut_date_idx on public.demandes_devis(statut, cree_le desc);
create index produits_categorie_idx on public.produits(categorie_id);

alter table public.administrateurs enable row level security;
alter table public.categories enable row level security;
alter table public.produits enable row level security;
alter table public.demandes_devis enable row level security;

revoke all on public.administrateurs, public.categories, public.produits, public.demandes_devis from public, anon, authenticated;
grant select on public.administrateurs, public.categories, public.produits, public.demandes_devis to authenticated;

-- Une personne connectée peut uniquement vérifier sa propre autorisation active.
create policy administrateur_peut_verifier_son_acces on public.administrateurs
  for select to authenticated using (utilisateur_id = (select auth.uid()) and actif = true);

-- La connexion seule ne suffit pas : les trois lectures exigent un administrateur actif.
create policy administrateur_peut_lire_categories on public.categories
  for select to authenticated using (exists (
    select 1 from public.administrateurs where utilisateur_id = (select auth.uid()) and actif = true
  ));
create policy administrateur_peut_lire_produits on public.produits
  for select to authenticated using (exists (
    select 1 from public.administrateurs where utilisateur_id = (select auth.uid()) and actif = true
  ));
create policy administrateur_peut_lire_demandes on public.demandes_devis
  for select to authenticated using (exists (
    select 1 from public.administrateurs where utilisateur_id = (select auth.uid()) and actif = true
  ));

-- Aucune insertion publique et aucune modification depuis le navigateur ne sont
-- autorisées ici. Le formulaire de devis actuel continue à utiliser WhatsApp ou
-- l’e-mail. La création et le suivi des données nécessiteront de futures règles.
commit;
