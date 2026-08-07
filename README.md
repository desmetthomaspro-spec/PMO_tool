# PMO Tool

Outil de gestion de projet simple : créez des projets, découpez-les en
sous-étapes (tâches), organisez-les dans un tableau **Kanban**, et
visualisez le planning dans une vue **Gantt** avec les **dépendances**
entre tâches — par projet ou tous projets confondus.

## Fonctionnalités

- **Projets** : création, modification, suppression, avec couleur et description.
- **Tâches** (sous-étapes) : titre, description, statut, dates de début/fin,
  progression, dépendances vers d'autres tâches du même projet.
- **Vue Kanban** par projet : colonnes *À faire / En cours / En revue / Terminé*,
  glisser-déposer pour changer une tâche de statut ou la réordonner.
- **Vue Gantt par projet** : barres positionnées sur une frise chronologique,
  flèches de dépendance entre tâches, ligne "aujourd'hui", zoom compact/détaillé.
- **Vue Gantt globale** (`/gantt`) : toutes les tâches de tous les projets,
  regroupées par projet.
- **Persistance locale** : toutes les données sont sauvegardées dans le
  `localStorage` du navigateur — aucun serveur ni base de données à installer.
- Protection contre les **dépendances circulaires** lors de l'ajout d'une dépendance.

## Lancer le projet en local

Prérequis : [Node.js](https://nodejs.org/) 20+.

```bash
npm install
npm run dev
```

Puis ouvrez l'URL affichée (par défaut http://localhost:5173).

Un projet de démonstration est créé automatiquement au premier lancement
pour illustrer le Kanban et le Gantt.

## Build de production

```bash
npm run build
npm run preview
```

Le dossier `dist/` généré est un site 100% statique (HTML/CSS/JS), déployable
tel quel sur n'importe quel hébergeur de fichiers statiques (Netlify, Vercel,
GitHub Pages, etc.) — aucun serveur applicatif requis.

## Déploiement sur GitHub Pages

`main` ne contient que le **code source** (TypeScript/React) : un navigateur
ne peut pas l'exécuter tel quel, il faut d'abord le compiler avec Vite. Le
dépôt inclut donc un workflow GitHub Actions (`.github/workflows/deploy.yml`)
qui, à chaque push sur `main`, build l'app et publie automatiquement le
résultat compilé (HTML/CSS/JS statique) sur une branche dédiée **`gh-pages`**
— générée et mise à jour automatiquement, à ne jamais modifier à la main.

Pour l'activer (une seule fois) :

1. Pousser/merger au moins une fois sur `main` pour que le workflow tourne
   et crée la branche `gh-pages` (onglet **Actions** du dépôt pour suivre
   la progression).
2. Sur GitHub, aller dans **Settings → Pages**.
3. Dans **Build and deployment → Source**, garder **Deploy from a branch**,
   puis choisir la branche **`gh-pages`** (dossier `/ (root)`).
4. L'URL s'affiche en haut de cette même page une fois le déploiement
   terminé (typiquement `https://<utilisateur>.github.io/<nom-du-dépôt>/`).

Les mises à jour suivantes sont automatiques : chaque push sur `main`
regénère `gh-pages`, pas besoin de retoucher les réglages. Pour lancer un
déploiement manuellement sans attendre un push, utiliser
**Actions → Deploy to GitHub Pages → Run workflow**.

Deux choix techniques rendent l'app compatible avec l'hébergement statique
de GitHub Pages (qui ne fait aucune réécriture d'URL côté serveur) :

- `vite.config.ts` utilise `base: './'` (chemins relatifs), donc les fichiers
  JS/CSS se chargent correctement même servis depuis un sous-dossier
  (`/<nom-du-dépôt>/`).
- Le routage utilise `HashRouter` (URLs du type `.../#/gantt`), pour qu'un
  rafraîchissement de page sur une route profonde (ex. `/projects/xyz`)
  ne retourne pas une 404 GitHub Pages.

## Stack technique

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) + [Vite](https://vite.dev/)
- [Tailwind CSS v4](https://tailwindcss.com/) pour le style
- [React Router](https://reactrouter.com/) pour la navigation
- [@dnd-kit](https://dndkit.com/) pour le glisser-déposer du Kanban
- [date-fns](https://date-fns.org/) pour la gestion des dates
- Vue Gantt (barres, dépendances, zoom) développée sur-mesure en SVG/React,
  sans dépendance externe

## Structure du code

```
src/
  types.ts               modèles de données (Project, Task, statuts, couleurs)
  store/                  état applicatif (Context + reducer) + persistance localStorage
  utils/                  dates, détection de cycles de dépendances, adaptation Gantt
  components/             Kanban, Gantt, modales de projet/tâche, layout
  pages/                  Dashboard, page Projet (Kanban/Gantt), Gantt global
```
