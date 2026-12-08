-- Contraintes et index du catalogue et des contenus.
begin;

create unique index if not exists categories_slug_unique_idx
  on public.categories (slug) where slug is not null;
create index if not exists categories_actives_nom_idx
  on public.categories (nom) where actif = true;
create index if not exists produits_publies_nom_idx
  on public.produits (nom) where publie = true;
create unique index if not exists contenu_site_cle_unique_idx
  on public.contenu_site (cle);
create index if not exists demandes_devis_statut_date_idx
  on public.demandes_devis (statut, cree_le desc);

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'categories_slug_format' and conrelid = 'public.categories'::regclass) then
    alter table public.categories add constraint categories_slug_format
      check (slug is null or slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conname = 'demandes_devis_champs_longueur' and conrelid = 'public.demandes_devis'::regclass) then
    alter table public.demandes_devis add constraint demandes_devis_champs_longueur check (
      char_length(trim(nom)) between 1 and 120
      and char_length(email) between 3 and 254
      and (entreprise is null or char_length(entreprise) <= 100)
      and (telephone is null or char_length(telephone) <= 30)
      and (secteur is null or char_length(secteur) <= 120)
      and (produit is null or char_length(produit) <= 120)
      and (quantite is null or char_length(quantite) <= 60)
      and (dimensions is null or char_length(dimensions) <= 160)
      and (delai is null or char_length(delai) <= 80)
      and (lieu is null or char_length(lieu) <= 120)
      and (message is null or char_length(message) <= 3000)
    ) not valid;
  end if;
end
$$;

commit;
