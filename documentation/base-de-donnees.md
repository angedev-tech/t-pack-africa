# Base de données Supabase

## Ordre des scripts

Sur un nouveau projet Supabase, appliquez les scripts dans l’ordre indiqué dans `schema.sql` :

1. `001_tableau_bord.sql` crée `administrateurs`, `categories`, `produits` et `demandes_devis`.
2. `tables.sql` ajoute les champs du catalogue, du devis et du contenu.
3. `relations.sql` ajoute les index et contraintes de validation.
4. `fonctions.sql` crée les fonctions de contrôle administrateur et de mise à jour de date.
5. `politiques-securite.sql` règle les droits RLS et Storage.
6. `donnees-initiales.sql` insère les huit catégories déjà présentes sur le site; aucun produit fictif n’est ajouté.

Les scripts sont séparés par responsabilité et doivent être appliqués dans cet ordre. Ils ne sont pas exécutés automatiquement; le dépôt ne contient pas de configuration Supabase CLI.

## Droits configurés

- La lecture publique est limitée aux catégories actives et aux produits publiés.
- Une personne non authentifiée peut insérer une demande de devis après consentement et validation de champs. Elle ne peut ni lire ni modifier les demandes.
- Un administrateur authentifié dont la ligne `administrateurs.actif` est vraie peut gérer les catégories, produits et contenus, consulter les devis et changer leur statut.
- Le bucket d’images est public en lecture; seuls les administrateurs actifs peuvent téléverser, modifier ou supprimer des objets. Les fichiers sont limités à JPEG, PNG ou WebP et à 8 Mo.
- La clé publiée/anon est visible dans le navigateur. Les politiques RLS, contraintes et droits Storage sont la frontière de sécurité; la clé `service_role` ne doit jamais être ajoutée au site.

## Application et préparation du compte

Ces scripts préparent un nouveau projet. Ne les exécutez pas tels quels sur une base existante sans comparer son schéma et préparer une sauvegarde. La migration `001_tableau_bord.sql` crée les tables directement; elle ne met pas automatiquement à niveau une base déjà utilisée.

Créez le premier utilisateur dans Supabase Auth. Ensuite, à partir d’un accès administratif sûr à la base, insérez son UUID dans `public.administrateurs`. N’accordez pas ce rôle depuis le navigateur et ne transmettez pas la clé `service_role` au site.

## Éléments à finaliser avant publication

Les insertions publiques peuvent recevoir du spam. La validation SQL limite les champs, mais un contrôle anti-robot ou une limitation de débit doit être ajouté avant un lancement à grande échelle. T-Pack Africa doit aussi choisir la durée de conservation des demandes et valider la politique de confidentialité avant d’activer publiquement leur enregistrement.
