-- À exécuter uniquement après comparaison avec diagnostic-catalogue.sql.
-- Ajoute les catégories initiales absentes. Aucun produit n’est créé.
-- Les lignes existantes, notamment les catégories inactives, ne sont pas modifiées.
-- Les conflits avec un index ou une contrainte unique sont ignorés.
-- Les lignes insérées sont retournées pour confirmation dans l’éditeur SQL.

begin;

insert into public.categories (nom, slug, description, actif)
values
  ('Sacs et sachets', 'sacs-et-sachets', 'Sacs kraft, sachets et pochons pour emballer et transporter.', true),
  ('Emballages alimentaires', 'emballages-alimentaires', 'Barquettes et contenants pour présenter et conserver vos préparations.', true),
  ('Pots et bols', 'pots-et-bols', 'Pots, bols et bocaux pour vos plats, desserts et produits.', true),
  ('Boîtes et cartons', 'boites-et-cartons', 'Boîtes et cartons pour la pâtisserie, la livraison et l’expédition.', true),
  ('Gobelets et bouteilles', 'gobelets-et-bouteilles', 'Gobelets, cups et bouteilles pour vos boissons et jus.', true),
  ('Emballages cosmétiques', 'emballages-cosmetiques', 'Contenants pour vos produits de beauté et de soin.', true),
  ('Pochettes et accessoires', 'pochettes-et-accessoires', 'Pochettes, sachets zippés et accessoires d’emballage.', true),
  ('Fournitures professionnelles', 'fournitures-professionnelles', 'Fournitures et équipements pour vos activités professionnelles.', true)
on conflict do nothing
returning id, nom, slug, actif;

commit;
