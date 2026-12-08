-- Fonctions exécutées avec les privilèges du propriétaire, limitées au contrôle
-- du droit administrateur et à la date de modification.
begin;

create or replace function public.est_administrateur_actif()
returns boolean
language sql
stable
security definer
set search_path = pg_catalog, public
as $$
  select exists (
    select 1
    from public.administrateurs
    where utilisateur_id = (select auth.uid())
      and actif = true
  );
$$;

revoke all on function public.est_administrateur_actif() from public, anon;
grant execute on function public.est_administrateur_actif() to authenticated;

create or replace function public.mettre_a_jour_date_modification()
returns trigger
language plpgsql
set search_path = pg_catalog
as $$
begin
  new.modifie_le := now();
  return new;
end;
$$;

drop trigger if exists produits_date_modification on public.produits;
create trigger produits_date_modification
  before update on public.produits
  for each row execute function public.mettre_a_jour_date_modification();

drop trigger if exists contenu_site_date_modification on public.contenu_site;
create trigger contenu_site_date_modification
  before update on public.contenu_site
  for each row execute function public.mettre_a_jour_date_modification();

commit;
