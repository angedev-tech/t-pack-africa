# Installation et prévisualisation

## Prérequis

Le site utilise HTML, CSS et JavaScript natif. Il n’y a ni `package.json`, ni paquet npm, ni étape de compilation à exécuter.

## Prévisualisation locale

Depuis la racine du dépôt, démarrez un serveur statique simple :

```powershell
python -m http.server 8000
```

Ouvrez ensuite `http://localhost:8000/`. Pour arrêter le serveur, utilisez `Ctrl+C` dans le terminal. Python sert uniquement à prévisualiser les fichiers.

## Publication sur GitHub Pages

GitHub Pages doit publier la racine du dépôt, où se trouvent `index.html` et les autres pages. Les fichiers CSS, JavaScript et images sont chargés par des chemins relatifs (`styles/`, `scripts/`, `services/` et `images/`). Les anciens chemins `devis.html` et `administration.html` redirigent vers les nouvelles pages.

## Déploiement sur Vercel

Le dépôt contient `vercel.json` pour indiquer à Vercel de publier directement la racine du projet. Aucune commande de build, installation npm ou sortie `dist/` n’est nécessaire.

1. Publiez le dépôt sur GitHub et connectez-vous à [Vercel](https://vercel.com/).
2. Choisissez **Add New → Project**, puis importez `angedev-tech/t-pack-africa`.
3. Gardez le répertoire racine du projet (`.`) et le framework **Other**. Laissez la commande de build vide; le répertoire de sortie est déjà défini par `vercel.json`.
4. Cliquez sur **Deploy**. Les déploiements suivants seront déclenchés automatiquement par les nouveaux commits poussés sur GitHub.

Après le déploiement, vérifiez les pages d’accueil, de demande de devis et d’administration, ainsi que l’accès à Supabase. Les clés et l’URL Supabase actuellement configurées dans `services/configuration-supabase.js` sont intégrées au JavaScript public du site : n’y mettez jamais de clé `sb_secret_` ou `service_role`. Pour modifier la configuration, mettez à jour ce fichier puis redéployez.

## Configuration Supabase

Dans `services/configuration-supabase.js`, renseignez `url` et `clePublique` avec l’URL d’un vrai projet et sa clé publique exacte. Le client accepte la clé `sb_publishable_…` ou une ancienne clé JWT dont le rôle est `anon`. Cette clé sera visible dans le navigateur; n’y placez jamais `sb_secret_`, `service_role`, un mot de passe ou un jeton privé. Le client affiche un diagnostic si l’URL ou le format de clé ne convient pas.

Sur un nouveau projet, appliquez les scripts SQL dans l’ordre de `base-de-donnees/schema.sql`. Sur une base déjà utilisée, comparez son schéma et préparez une migration de mise à niveau ainsi qu’une sauvegarde au lieu d’exécuter les scripts de création tels quels.

Créez le premier compte dans Supabase Auth, puis ajoutez son UUID à `public.administrateurs` avec une opération SQL exécutée par un administrateur de la base. Les pages d’administration ne permettent pas d’accorder de nouveaux droits; cela évite de déléguer cette autorisation depuis le navigateur.

Avant de publier l’option d’enregistrement des demandes, T-Pack Africa doit préciser sa durée de conservation et valider le texte de confidentialité. Le formulaire conserve aussi les options actuelles de préparation manuelle par WhatsApp et e-mail.

## PWA et installation

Le manifeste `manifest.json` décrit l’application installable et ses icônes dérivées de `images/logo.jpg`. Le script `scripts/installation-pwa.js` affiche une invitation lors de la première visite, retient l’événement d’installation natif quand le navigateur le propose et fournit les étapes d’ajout à l’écran d’accueil sur iOS ou dans les autres navigateurs. Le choix d’afficher l’invitation est mémorisé dans le stockage local du navigateur.

Le préchargeur est défini dans `styles/prechargement.css` et `scripts/prechargement.js`. Il est activé uniquement sur la page d’accueil et reste affiché cinq secondes, transition comprise, puis se ferme automatiquement.

Le fichier `service-worker.js`, placé à la racine pour couvrir aussi le chemin du site sur GitHub Pages, met en cache les ressources publiques et les pages déjà consultées. Il ignore les pages d’administration et les requêtes Supabase. Le site reste utilisable en ligne même si l’enregistrement du service worker échoue.

L’installation nécessite un hébergement HTTPS, comme GitHub Pages ou Vercel. Sur iPhone et iPad, l’utilisateur doit utiliser le menu Partager du navigateur puis « Ajouter à l’écran d’accueil ».

## Fonctions
- Les familles du catalogue restent visibles sans Supabase. Les produits détaillés publiés sont chargés depuis la base lorsqu’elle est configurée.
- Le panier de devis demeure dans le navigateur.
- Le formulaire peut enregistrer une demande lorsque Supabase et les règles RLS sont prêts; il peut aussi préparer un message que l’utilisateur vérifie et envoie lui-même.
- L’administration permet de gérer produits, catégories, demandes, images et blocs de contenu pour un administrateur actif.

Les scripts clients envoient des requêtes directement à Supabase. La base de données et Storage doivent donc appliquer leurs politiques RLS aux rôles `anon` et `authenticated`.

## Table présente mais absente de l’API Supabase

Si une table apparaît dans le Table Editor mais que l’API REST répond « table not found in the schema cache », vérifier que le schéma `public` figure dans les schémas exposés dans les paramètres Data API. Puis exécuter cette commande dans le SQL Editor du projet :

```sql
NOTIFY pgrst, 'reload schema';
```

Cette commande recharge le cache PostgREST sans modifier les lignes ni les tables. Après son exécution, réessayer le formulaire et l’administration.

## Tests locaux du formulaire

Node.js n’est nécessaire que pour exécuter les tests unitaires du système de devis; le site lui-même reste statique et ne nécessite pas Node en production. Depuis la racine du dépôt, lancez :

```powershell
node tests/service-devis.test.js
node tests/formulaire-devis.test.js
```

Ces tests vérifient les données envoyées, les validations, la recherche et la pagination, le champ piège anti-robot, le double envoi et la gestion d’une erreur Supabase. Les tests d’intégration Supabase et l’affichage sur appareils réels nécessitent une base initialisée et un navigateur disponible.

Le champ piège et le verrouillage des doubles clics filtrent les robots courants dans le navigateur. Une limitation résistante aux appels directs de l’API publique nécessite une fonction côté serveur avec limitation de débit et vérification anti-robot; le dépôt ne contient pas encore cette fonction.
