# PMO Tool

Outil de gestion de projet simple : créez des projets, découpez-les en
sous-étapes (tâches), organisez-les dans un tableau **Kanban**, et
visualisez le planning dans une vue **Gantt** avec les **dépendances**
entre tâches — par projet ou tous projets confondus.

## Fonctionnalités

- **Projets** : création, modification, suppression, avec couleur, description et budget.
- **Tâches** : titre, description, statut, priorité, tags, sous-tâches,
  charge estimée, temps passé (journal d'entrées), dates de début/fin,
  progression, dépendances vers d'autres tâches du même projet.
- **Vue Kanban** par projet : colonnes *À faire / En cours / En revue / Terminé*,
  glisser-déposer pour changer une tâche de statut ou la réordonner, recherche
  et filtres (tag, priorité), bascule **chemin critique**.
- **Vue Gantt par projet** : barres positionnées sur une frise chronologique,
  flèches de dépendance entre tâches, **jalons** (marqueurs losange), ligne
  "aujourd'hui", **chemin critique** (méthode CPM), zoom compact/détaillé.
- **Vue Gantt globale** (`/gantt`) : toutes les tâches et jalons de tous les
  projets, regroupés par projet.
- **Charge de travail** (`/charge`) : répartition des heures estimées des
  tâches en cours sur leurs jours ouvrés, comparée à une capacité quotidienne
  configurable, avec prise en compte des jours d'indisponibilité (congés).
- **Budget** (onglet par projet) : suivi budget vs dépenses, avec journal
  des dépenses.
- **Rapports** (`/rapports`) : avancement, retards, heures passées/estimées,
  dépenses, répartition par statut/priorité, courbe des tâches terminées sur
  30 jours, export CSV, export PDF (impression navigateur).
- **Tableau de bord** (page d'accueil) : échéances proches (7 jours), tâches
  en retard, et tâches bloquantes (celles dont dépendent le plus d'autres
  tâches) — cliquer sur une tâche ouvre directement sa fiche.
- **Corbeille & historique** (`/corbeille`) : les projets et tâches supprimés
  sont déplacés vers une corbeille (restauration ou suppression définitive),
  un journal d'audit trace les créations/modifications/suppressions/changements
  de statut, et une sauvegarde complète des données est exportable/importable
  en JSON.
- **Génération de présentation** (`/presentation`) : sélectionnez un ou
  plusieurs projets pour générer un support HTML/CSS autonome (fixe 16:9,
  animé, exportable en un seul fichier) résumant avancement, échéances et
  risques — voir ci-dessous.
- **Persistance locale** : toutes les données sont sauvegardées dans le
  `localStorage` du navigateur — aucun serveur ni base de données à installer.
- Protection contre les **dépendances circulaires** lors de l'ajout d'une dépendance.
- **Thème clair/sombre**, avec bascule persistée et typographie distinctive
  (Fraunces + Work Sans) — voir « Système de design » ci-dessous.
- **Responsive** : navigation adaptée (menu hamburger en dessous de `lg`),
  mise en page fluide jusqu'au mobile.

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

Le dépôt inclut un workflow GitHub Actions (`.github/workflows/deploy.yml`)
qui build et publie automatiquement le site sur GitHub Pages à chaque push
sur `main`.

Pour l'activer :

1. Sur GitHub, aller dans **Settings → Pages**.
2. Dans **Build and deployment → Source**, choisir **GitHub Actions**.
3. Pousser (ou merger) sur `main` : le workflow build l'app et la publie.
4. L'URL est indiquée dans l'onglet **Actions** du run, ou dans
   **Settings → Pages** une fois le premier déploiement terminé (typiquement
   `https://<utilisateur>.github.io/<nom-du-dépôt>/`).

Pour lancer un déploiement manuellement sans attendre un push, utiliser
**Actions → Deploy to GitHub Pages → Run workflow**.

Deux choix techniques rendent l'app compatible avec l'hébergement statique
de GitHub Pages (qui ne fait aucune réécriture d'URL côté serveur) :

- `vite.config.ts` utilise `base: './'` (chemins relatifs), donc les fichiers
  JS/CSS se chargent correctement même servis depuis un sous-dossier
  (`/<nom-du-dépôt>/`).
- Le routage utilise `HashRouter` (URLs du type `.../#/gantt`), pour qu'un
  rafraîchissement de page sur une route profonde (ex. `/projects/xyz`)
  ne retourne pas une 404 GitHub Pages.

## Génération de présentation

La page **Présentation** (`/presentation`) construit, entièrement côté
client, un support HTML/CSS autonome pour un ou plusieurs projets choisis :
diapositive de titre, vue d'ensemble (avancement, répartition par statut),
échéances & risques (retards / échéances proches / tâches bloquantes — les
mêmes données que le tableau de bord), comparatif si plusieurs projets sont
sélectionnés, et diapositive de clôture. Deux densités sont proposées :
« Détaillée » (plus de diapositives, pour une lecture asynchrone) et
« Synthétique » (une diapositive par projet, pour une présentation orale).

Le résultat peut être ouvert en plein écran ou téléchargé en `.html` — un
fichier unique, sans dépendance, à ouvrir dans n'importe quel navigateur
(navigation au clavier/tactile/molette, mise à l'échelle automatique).

Le design suit les lignes directrices du skill Claude
[`frontend-slides`](https://github.com/zarazhangrui/frontend-slides) (vendu
dans `.claude/skills/frontend-slides/`, licence MIT) : stage fixe 1920×1080
mis à l'échelle globalement (jamais de réagencement du contenu par appareil),
animations d'entrée en cascade, typographies distinctives (Fraunces,
Work Sans, JetBrains Mono — pas de police système générique). La génération
étant ici programmatique (le site déployé n'a pas d'IA en ligne pour
converser sur le style au moment de la génération), un seul système visuel
« sur mesure » a été conçu une fois en code plutôt que le parcours interactif
habituel du skill (3 previews de style, questions-réponses) ; les
diapositives restent, elles, entièrement générées dynamiquement à partir des
données réelles des projets sélectionnés.

## Système de design

L'interface applique les principes du skill Claude
[`power-design`](https://github.com/ItsssssJack/power-design) (vendu dans
`.claude/skills/power-design/`, licence MIT — voir `principles/web-principles.md`
pour les 20 règles suivies) :

- **Tokens de couleur sémantiques** (`src/index.css`) : les composants ne
  référencent jamais une couleur brute (`slate-500`, `blue-600`…) mais des
  rôles (`bg-surface`, `text-fg`, `text-muted`, `border-border`, `bg-accent`,
  `text-danger`…). Le mode sombre redéfinit uniquement ces tokens sous
  `[data-theme="dark"]` — aucun composant n'a besoin de connaître le thème
  actif. Bascule dans l'en-tête, persistée en `localStorage`, appliquée avant
  le premier rendu (script inline dans `index.html`) pour éviter le flash du
  mauvais thème.
- **Typographie distinctive** : Fraunces (titres, gros chiffres) + Work Sans
  (texte courant) via Google Fonts — pas de police système générique.
- **États de focus visibles** : un seul style `:focus-visible` global (≥2px,
  couleur d'accent) couvre tous les éléments interactifs au clavier, sans
  anneau visible pour la souris.
- `prefers-reduced-motion` respecté globalement.

Le même tandem Fraunces/Work Sans est utilisé par le générateur de
présentation (voir plus haut), pour une identité visuelle cohérente entre
l'application et ses exports.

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
  types.ts               modèles de données (Project, Task, Milestone, Expense, Trash, Audit, Settings…)
  store/                  état applicatif (Context + reducer), migration/normalisation, persistance localStorage
  utils/                  dates, cycles de dépendances, adaptation Gantt, chemin critique (CPM),
                          charge de travail, export CSV, courbe de rapports
  components/             Kanban, Gantt, modales (projet/tâche/jalon/dépense), budget, layout
  pages/                  Dashboard, page Projet (Kanban/Gantt/Budget), Gantt global,
                          Charge de travail, Rapports, Corbeille & historique
```
