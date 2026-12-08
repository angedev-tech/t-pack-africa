-- RLS: lecture publique limitée au contenu publié; écriture réservée aux
-- administrateurs actifs. Les demandes reçues publiquement restent privées.
begin;

alter table public.categories enable row level security;
alter table public.produits enable row level security;
alter table public.demandes_devis enable row level security;
alter table public.administrateurs enable row level security;
alter table public.contenu_site enable row level security;

revoke all on public.administrateurs, public.categories, public.produits, public.demandes_devis, public.contenu_site from public, anon, authenticated;
grant select on public.administrateurs to authenticated;
grant select on public.categories, public.produits, public.contenu_site to anon, authenticated;
grant insert (nom, entreprise, email, telephone, secteur, produit, quantite, dimensions, delai, lieu, message, consentement_donne)
  on public.demandes_devis to anon;
grant select on public.demandes_devis to authenticated;
grant update (statut) on public.demandes_devis to authenticated;
grant insert (nom, slug, description, image_url, actif), update (nom, slug, description, image_url, actif), delete
  on public.categories to authenticated;
grant insert (categorie_id, nom, description, publie, reference, image_url, image_chemin),
  update (categorie_id, nom, description, publie, reference, image_url, image_chemin), delete
  on public.produits to authenticated;
grant insert (cle, titre, contenu, publie), update (cle, titre, contenu, publie), delete
  on public.contenu_site to authenticated;

drop policy if exists administrateur_peut_verifier_son_acces on public.administrateurs;
create policy administrateur_peut_verifier_son_acces on public.administrateurs
  for select to authenticated
  using (utilisateur_id = (select auth.uid()) and actif = true);

drop policy if exists administrateur_peut_lire_categories on public.categories;
drop policy if exists administrateur_peut_lire_produits on public.produits;
drop policy if exists administrateur_peut_lire_demandes on public.demandes_devis;

drop policy if exists categories_actives_publiques on public.categories;
create policy categories_actives_publiques on public.categories
  for select to anon, authenticated using (actif = true);
drop policy if exists categories_admin_completes on public.categories;
create policy categories_admin_completes on public.categories
  for all to authenticated
  using ((select public.est_administrateur_actif()))
  with check ((select public.est_administrateur_actif()));

drop policy if exists produits_publies_publics on public.produits;
create policy produits_publies_publics on public.produits
  for select to anon, authenticated using (
    publie = true
    and (categorie_id is null or exists (
      select 1 from public.categories c where c.id = categorie_id and c.actif = true
    ))
  );
drop policy if exists produits_admin_complets on public.produits;
create policy produits_admin_complets on public.produits
  for all to authenticated
  using ((select public.est_administrateur_actif()))
  with check ((select public.est_administrateur_actif()));

drop policy if exists demandes_devis_insertion_publique on public.demandes_devis;
create policy demandes_devis_insertion_publique on public.demandes_devis
  for insert to anon
  with check (
    statut = 'nouveau'
    and consentement_donne = true
    and char_length(trim(nom)) between 1 and 120
    and char_length(email) between 3 and 254
    and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  );
drop policy if exists demandes_devis_lecture_admin on public.demandes_devis;
create policy demandes_devis_lecture_admin on public.demandes_devis
  for select to authenticated
  using ((select public.est_administrateur_actif()));
drop policy if exists demandes_devis_statut_admin on public.demandes_devis;
create policy demandes_devis_statut_admin on public.demandes_devis
  for update to authenticated
  using ((select public.est_administrateur_actif()))
  with check ((select public.est_administrateur_actif()));

drop policy if exists contenu_site_publie_public on public.contenu_site;
create policy contenu_site_publie_public on public.contenu_site
  for select to anon, authenticated using (publie = true);
drop policy if exists contenu_site_admin_complet on public.contenu_site;
create policy contenu_site_admin_complet on public.contenu_site
  for all to authenticated
  using ((select public.est_administrateur_actif()))
  with check ((select public.est_administrateur_actif()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('images-produits', 'images-produits', true, 8388608, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists images_produits_lecture_publique on storage.objects;
create policy images_produits_lecture_publique on storage.objects
  for select to anon, authenticated using (bucket_id = 'images-produits');
drop policy if exists images_produits_ajout_admin on storage.objects;
create policy images_produits_ajout_admin on storage.objects
  for insert to authenticated
  with check (bucket_id = 'images-produits' and (select public.est_administrateur_actif()));
drop policy if exists images_produits_modification_admin on storage.objects;
create policy images_produits_modification_admin on storage.objects
  for update to authenticated
  using (bucket_id = 'images-produits' and (select public.est_administrateur_actif()))
  with check (bucket_id = 'images-produits' and (select public.est_administrateur_actif()));
drop policy if exists images_produits_suppression_admin on storage.objects;
create policy images_produits_suppression_admin on storage.objects
  for delete to authenticated
  using (bucket_id = 'images-produits' and (select public.est_administrateur_actif()));

commit;
