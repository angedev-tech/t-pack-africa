# Architecture du projet

## État actuel

Le dépôt est un site statique publié par GitHub Pages. Il n’a ni `package.json`, ni serveur Node.js/Express configuré, ni compilation. Le HTML, le CSS, le JavaScript et le SQL sont dans des fichiers séparés. Les classes CSS personnalisées sont en français, minuscules, sans accents et séparées par des tirets.

### Pages publiques à la racine

| Fichier | Rôle |
| --- | --- |
| `index.html` | Accueil |
| `produits.html` | Familles existantes et catalogue dynamique des produits publiés |
| `details-produit.html` | Détail d’un produit publié, chargé par son identifiant |
| `familles.html` | Informations et sélections par famille |
| `a-propos.html` | Présentation de l’entreprise |
| `solutions.html` | Solutions et secteurs servis |
| `contact.html` | Coordonnées et préparation d’un message de contact |
| `demande-devis.html` | Formulaire de devis, enregistrement Supabase si configuré ou préparation d’un message |
| `devis.html` | Ancienne adresse conservée par redirection vers `demande-devis.html` |
| `realisations.html` | Réalisations |
| `actualites.html` | Actualités |
| `faq.html` | Questions fréquentes |
| `mentions-legales.html` | Mentions légales |
| `confidentialite.html` | Politique de confidentialité; la durée de conservation des demandes reste à définir |
| `administration.html` | Ancienne adresse conservée par redirection vers `administration/connexion.html` |
| `404.html` | Page d’erreur GitHub Pages |

`documents/inventaire-conversion.html` est un document de travail non indexé, conservé hors de la navigation publique.

### Administration

| Fichier | Rôle |
| --- | --- |
| `administration/connexion.html` | Connexion Supabase Auth et vérification du rôle administrateur |
| `administration/tableau-de-bord.html` | Statistiques et demandes récentes |
| `administration/produits.html` | Liste et suppression de produits |
| `administration/ajouter-produit.html` | Création ou modification d’un produit, avec téléversement d’image |
| `administration/categories.html` | Création, modification et suppression de catégories |
| `administration/demandes-devis.html` | Consultation des demandes et changement de statut |
| `administration/parametres.html` | Gestion des blocs de contenu publiés sur le site |

Les pages sont protégées par Supabase Auth et les politiques RLS, sous réserve de l’application des scripts SQL et d’une configuration valide.

### Fichiers actifs par responsabilité

| Dossier ou fichier | Langage | Rôle |
| --- | --- | --- |
| `styles/variables.css` | CSS | Couleurs, largeur et ombre partagées |
| `styles/principal.css` | CSS | Réinitialisation, corps, conteneurs et focus clavier |
| `styles/base.css` | CSS | Point d’entrée de compatibilité vers les styles principaux |
| `styles/entete.css` | CSS | En-tête et logo |
| `styles/navigation.css` | CSS | Liens de navigation, menu mobile et état courant |
| `styles/boutons.css` | CSS | Boutons et compteurs |
| `styles/accueil.css` | CSS | Bandeau d’accueil |
| `styles/sections.css` | CSS | Sections et blocs de présentation partagés |
| `styles/catalogue.css` | CSS | Recherche, filtres et cartes de familles et produits |
| `styles/produits.css` | CSS | Fiche détaillée d’un produit |
| `styles/solutions.css` | CSS | Avantages et secteurs |
| `styles/secteurs.css` | CSS | Ancien point d’entrée conservé vers `solutions.css` |
| `styles/contact.css` | CSS | Coordonnées, carte et grille de contact |
| `styles/formulaires.css` | CSS | Formulaires, panier de devis et consentement |
| `styles/informations.css` | CSS | FAQ, coordonnées et carte |
| `styles/pied-de-page.css` | CSS | Pied de page et lien de messagerie |
| `styles/administration.css` | CSS | Connexion et écrans du tableau de bord |
| `styles/responsive.css` | CSS | Mise en page responsive et règles communes complémentaires |
| `styles/adaptation.css` | CSS | Ancien point d’entrée conservé vers `responsive.css` |
| `styles/style.css` | CSS | Point d’entrée qui importe les feuilles partagées |
| `scripts/principal.js` | JavaScript | État JavaScript général et année du pied de page |
| `scripts/navigation.js` | JavaScript | Menu mobile et navigation au clavier |
| `scripts/accueil.js` | JavaScript | Affichage des blocs de contenu publiés dans Supabase |
| `scripts/panier.js` | JavaScript | Sélection locale de familles et quantités pour un devis |
| `scripts/recherche.js` | JavaScript | Normalisation de la recherche du catalogue |
| `scripts/filtres.js` | JavaScript | Recherche et filtres des familles |
| `scripts/produits.js` | JavaScript | Chargement du catalogue dynamique public |
| `scripts/details-produit.js` | JavaScript | Chargement et rendu d’un produit par identifiant |
| `scripts/demande-devis.js` | JavaScript | Validation, préparation ou enregistrement d’une demande |
| `scripts/communication.js` | JavaScript | Préparation d’un message e-mail ou WhatsApp |
| `scripts/contact.js` | JavaScript | Validation du formulaire de contact |
| `scripts/administration/principal.js` | JavaScript | Contrôle d’accès commun et déconnexion |
| `scripts/administration/connexion.js` | JavaScript | Connexion et redirection après vérification du rôle |
| `scripts/administration/tableau-de-bord.js` | JavaScript | Chargement des statistiques et demandes récentes |
| `scripts/administration/gestion-produits.js` | JavaScript | Création, modification, téléversement et suppression de produits |
| `scripts/administration/gestion-categories.js` | JavaScript | Gestion des catégories |
| `scripts/administration/gestion-devis.js` | JavaScript | Liste des devis et modification de leur statut |
| `scripts/administration/parametres.js` | JavaScript | Gestion des blocs de contenu |
| `services/configuration-supabase.js` | JavaScript | URL du projet et emplacement de sa clé publiable; la clé doit correspondre au format accepté |
| `services/client-supabase.js` | JavaScript | Appels REST, Auth et Storage sans dépendance npm |
| `services/authentification.js` | JavaScript | Session Auth, renouvellement et contrôle du rôle |
| `services/service-produits.js` | JavaScript | Lecture publique et gestion administrateur des produits |
| `services/service-categories.js` | JavaScript | Lecture publique et gestion des catégories |
| `services/service-devis.js` | JavaScript | Enregistrement et suivi des demandes |
| `services/service-images.js` | JavaScript | Téléversement d’images avec contrôles de type et de taille |
| `services/service-contenu.js` | JavaScript | Lecture et gestion des contenus |
| `base-de-donnees/` | SQL | Schéma, relations, fonctions, RLS et catégories initiales |
| `images/` | Images | Logo et visuels déjà utilisés par les pages |
| `documentation/` | Markdown | Architecture, installation et base de données |
| `.gitignore` | Git | Exclusion des secrets locaux et des sorties générées |

Les pages n’intègrent pas de CSS ni de code JavaScript en ligne. Aucun fichier TypeScript ni serveur Node n’est nécessaire à l’architecture actuelle. `styles/base.css`, `styles/style.css`, `styles/secteurs.css` et `styles/adaptation.css` restent comme points d’entrée de compatibilité.

## Activation des services

Le catalogue dynamique, l’enregistrement des demandes et les écrans d’administration utilisent les services Supabase. Le client accepte une clé `sb_publishable_…` ou une ancienne clé JWT ayant le rôle `anon`; une valeur au mauvais format désactive les appels et affiche un diagnostic. Il faut appliquer les scripts SQL dans l’ordre indiqué par `base-de-donnees/schema.sql`, créer un compte Auth, puis inscrire son UUID dans `public.administrateurs`. Le formulaire de devis nécessite aussi une durée de conservation définie avant son activation publique.

Les demandes publiques ne sont pas protégées contre le spam par une limite de débit. Ajouter un contrôle anti-robot ou un mécanisme de limitation avant un lancement à grande échelle.
