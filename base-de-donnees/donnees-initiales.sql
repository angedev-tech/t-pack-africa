-- Catégories reprises du catalogue public existant. Aucun produit fictif n’est créé.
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
on conflict (slug) where slug is not null do nothing;

commit;
