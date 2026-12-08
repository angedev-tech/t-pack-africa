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

## Diagnostic du catalogue

Sur une base existante, exécutez `diagnostic-catalogue.sql` dans l’éditeur SQL Supabase avec un accès administrateur. Ce script est en lecture seule : il compte les catégories actives, les produits publiés et les contenus publiés, puis affiche les catégories et politiques RLS réellement présentes.

Comparez les catégories et leurs slugs avec `donnees-initiales.sql`. Si certaines sont absentes, `reparer-categories-manquantes.sql` ajoute uniquement les lignes qui ne rencontrent aucune contrainte unique. Il ne supprime rien, ne modifie pas les catégories existantes et ne crée aucun produit. Une catégorie existante mais inactive reste inactive; son activation doit être décidée séparément dans l’administration.

### Résultat du contrôle Supabase du 8 décembre 2026

Le diagnostic en lecture seule communiqué depuis l’éditeur SQL indique actuellement zéro ligne dans `categories`, `produits` et `contenu_site`, et aucune catégorie retournée. Les politiques RLS affichées pour ces tables correspondent aux règles attendues dans `politiques-securite.sql`. La cause des réponses publiques `[]` est donc l’absence de données dans les tables, et non une catégorie inactive ou une politique publique manquante. L’historique ne permet pas de savoir si le script initial n’a jamais été appliqué ou si les lignes ont été supprimées auparavant.

`donnees-initiales.sql` contient huit catégories et aucun produit. Après validation, `reparer-categories-manquantes.sql` peut ajouter ces catégories. Les produits et contenus restent à renseigner avec des informations approuvées par T-Pack Africa.

### Vérification après ajout des catégories

Après l’ajout communiqué par le propriétaire, l’API REST publique a répondu `200` avec huit catégories, toutes actives. Leurs huit slugs correspondent aux données initiales. Les endpoints publics des produits et contenus publiés répondent encore `200` avec une liste vide; aucun produit fictif n’a été ajouté.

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
