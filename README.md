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

Le dossier `dist/` généré est un site statique déployable tel quel
(Netlify, Vercel, GitHub Pages, etc.).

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
