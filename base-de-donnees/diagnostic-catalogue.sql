-- Diagnostic en lecture seule à exécuter dans l’éditeur SQL Supabase.
-- Vérifie les lignes et politiques réellement présentes dans le projet.

select 'categories' as table_catalogue,
       count(*) as lignes_totales,
       count(*) filter (where actif = true) as lignes_visibles_publiquement
from public.categories
union all
select 'produits',
       count(*),
       count(*) filter (where publie = true)
from public.produits
union all
select 'contenu_site',
       count(*),
       count(*) filter (where publie = true)
from public.contenu_site;

select c.nom, c.slug, c.actif,
       count(p.id) as nombre_produits,
       count(p.id) filter (where p.publie = true) as nombre_produits_publies
from public.categories c
left join public.produits p on p.categorie_id = c.id
group by c.id, c.nom, c.slug, c.actif
order by c.nom;

select n.nspname as schema_name,
       c.relname as table_catalogue,
       c.relrowsecurity as rls_active,
       c.relforcerowsecurity as rls_forcee
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public'
  and c.relname in ('categories', 'produits', 'contenu_site')
order by c.relname;

select schemaname, tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('categories', 'produits', 'contenu_site')
order by tablename, policyname;
