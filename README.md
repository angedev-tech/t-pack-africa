# T-Pack Africa

Site vitrine statique en HTML, CSS et JavaScript natif, publiable depuis la racine du dépôt par GitHub Pages ou Vercel. Le dépôt ne contient pas de serveur Node.js, de chaîne de compilation ni de dépendance npm configurée.

## Documentation

- [Architecture et inventaire des fichiers](documentation/architecture.md)
- [Installation et prévisualisation](documentation/installation.md)
- [Déploiement sur Vercel](documentation/installation.md#deploiement-sur-vercel)
- [État et évolution de la base de données](documentation/base-de-donnees.md)

## Structure actuelle

- Les pages publiques restent à la racine; `devis.html` garde une redirection vers `demande-devis.html`.
- `styles/` contient les feuilles CSS; `scripts/` contient les scripts du navigateur.
- `services/` contient le client Supabase sans dépendance npm et les services d’authentification, de catalogue, de devis, d’images et de contenus.
- `base-de-donnees/` contient les scripts SQL de création, relations, fonctions, politiques RLS et données initiales.
- `images/` conserve les images existantes; `administration.html` redirige vers les écrans dans `administration/`.

## Prévisualisation locale

Python est facultatif. Depuis la racine du dépôt, lancez `python -m http.server 8000`, puis ouvrez `http://localhost:8000/`. Aucun `npm install` n’est nécessaire.

Les formulaires peuvent enregistrer un devis lorsque Supabase est configuré, ou préparer un message que la personne vérifie et envoie dans WhatsApp ou son application e-mail. L’administration et le catalogue détaillé nécessitent aussi la configuration Supabase et l’application des règles RLS.

## Sécurité

La clé publiée Supabase (`sb_publishable_…` ou une clé anonyme ayant le rôle `anon`) est conçue pour être visible par le navigateur; les politiques RLS doivent donc protéger chaque table et chaque opération. N’ajoutez jamais de clé `service_role`, de mot de passe ni de jeton privé aux fichiers publics.
