import { v4 as uuid } from 'uuid';
import type { AppState } from '../types';
import { addDaysISO, todayISO } from '../utils/date';

export function seedState(): AppState {
  const now = new Date().toISOString();
  const today = todayISO();

  const projectId = uuid();

  const specId = uuid();
  const designId = uuid();
  const devId = uuid();
  const contentId = uuid();
  const qaId = uuid();
  const launchId = uuid();

  return {
    projects: [
      {
        id: projectId,
        name: 'Lancement site vitrine',
        description: "Refonte et mise en ligne du nouveau site vitrine de l'entreprise.",
        color: '#2563eb',
        createdAt: now,
      },
    ],
    tasks: [
      {
        id: specId,
        projectId,
        title: 'Cahier des charges',
        description: 'Définir les besoins et les contenus attendus.',
        status: 'done',
        start: addDaysISO(today, -10),
        end: addDaysISO(today, -6),
        progress: 100,
        dependencies: [],
        order: 0,
        createdAt: now,
      },
      {
        id: designId,
        projectId,
        title: 'Maquettes UI',
        description: 'Wireframes puis maquettes haute-fidélité.',
        status: 'in_progress',
        start: addDaysISO(today, -5),
        end: addDaysISO(today, 1),
        progress: 60,
        dependencies: [specId],
        order: 0,
        createdAt: now,
      },
      {
        id: contentId,
        projectId,
        title: 'Rédaction des contenus',
        description: 'Textes des pages principales.',
        status: 'in_progress',
        start: addDaysISO(today, -3),
        end: addDaysISO(today, 3),
        progress: 40,
        dependencies: [specId],
        order: 1,
        createdAt: now,
      },
      {
        id: devId,
        projectId,
        title: 'Intégration & développement',
        description: 'Développement du site à partir des maquettes.',
        status: 'todo',
        start: addDaysISO(today, 2),
        end: addDaysISO(today, 10),
        progress: 0,
        dependencies: [designId, contentId],
        order: 0,
        createdAt: now,
      },
      {
        id: qaId,
        projectId,
        title: 'Tests & recette',
        description: 'Vérification fonctionnelle et corrections.',
        status: 'todo',
        start: addDaysISO(today, 11),
        end: addDaysISO(today, 14),
        progress: 0,
        dependencies: [devId],
        order: 1,
        createdAt: now,
      },
      {
        id: launchId,
        projectId,
        title: 'Mise en ligne',
        description: 'Déploiement en production.',
        status: 'todo',
        start: addDaysISO(today, 15),
        end: addDaysISO(today, 15),
        progress: 0,
        dependencies: [qaId],
        order: 2,
        createdAt: now,
      },
    ],
  };
}
