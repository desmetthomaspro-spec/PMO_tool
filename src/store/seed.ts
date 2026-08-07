import { v4 as uuid } from 'uuid';
import type { AppState } from '../types';
import { DEFAULT_SETTINGS } from '../types';
import { addDaysISO, todayISO } from '../utils/date';

export function seedState(): AppState {
  const now = new Date().toISOString();
  const today = todayISO();

  const projectId = uuid();

  const specId = uuid();
  const designId = uuid();
  const contentId = uuid();
  const devId = uuid();
  const qaId = uuid();
  const launchId = uuid();

  return {
    projects: [
      {
        id: projectId,
        name: 'Lancement site vitrine',
        description: "Refonte et mise en ligne du nouveau site vitrine de l'entreprise.",
        color: '#2563eb',
        budget: 8000,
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
        priority: 'medium',
        start: addDaysISO(today, -10),
        end: addDaysISO(today, -6),
        progress: 100,
        dependencies: [],
        tags: ['cadrage'],
        subtasks: [],
        estimatedHours: 8,
        timeLog: [{ id: uuid(), date: addDaysISO(today, -8), hours: 8 }],
        order: 0,
        createdAt: now,
      },
      {
        id: designId,
        projectId,
        title: 'Maquettes UI',
        description: 'Wireframes puis maquettes haute-fidélité.',
        status: 'in_progress',
        priority: 'high',
        start: addDaysISO(today, -5),
        end: addDaysISO(today, 1),
        progress: 60,
        dependencies: [specId],
        tags: ['design'],
        subtasks: [
          { id: uuid(), title: 'Wireframes', done: true },
          { id: uuid(), title: 'Maquettes haute-fidélité', done: false },
        ],
        estimatedHours: 16,
        timeLog: [{ id: uuid(), date: addDaysISO(today, -2), hours: 9 }],
        order: 0,
        createdAt: now,
      },
      {
        id: contentId,
        projectId,
        title: 'Rédaction des contenus',
        description: 'Textes des pages principales.',
        status: 'in_progress',
        priority: 'medium',
        start: addDaysISO(today, -3),
        end: addDaysISO(today, 3),
        progress: 40,
        dependencies: [specId],
        tags: ['contenu'],
        subtasks: [],
        estimatedHours: 10,
        timeLog: [],
        order: 1,
        createdAt: now,
      },
      {
        id: devId,
        projectId,
        title: 'Intégration & développement',
        description: 'Développement du site à partir des maquettes.',
        status: 'todo',
        priority: 'urgent',
        start: addDaysISO(today, 2),
        end: addDaysISO(today, 10),
        progress: 0,
        dependencies: [designId, contentId],
        tags: ['dev'],
        subtasks: [],
        estimatedHours: 40,
        timeLog: [],
        order: 0,
        createdAt: now,
      },
      {
        id: qaId,
        projectId,
        title: 'Tests & recette',
        description: 'Vérification fonctionnelle et corrections.',
        status: 'todo',
        priority: 'high',
        start: addDaysISO(today, 11),
        end: addDaysISO(today, 14),
        progress: 0,
        dependencies: [devId],
        tags: ['qa'],
        subtasks: [],
        estimatedHours: 12,
        timeLog: [],
        order: 1,
        createdAt: now,
      },
      {
        id: launchId,
        projectId,
        title: 'Mise en ligne',
        description: 'Déploiement en production.',
        status: 'todo',
        priority: 'urgent',
        start: addDaysISO(today, 15),
        end: addDaysISO(today, 15),
        progress: 0,
        dependencies: [qaId],
        tags: [],
        subtasks: [],
        estimatedHours: 3,
        timeLog: [],
        order: 2,
        createdAt: now,
      },
    ],
    milestones: [
      {
        id: uuid(),
        projectId,
        title: 'Validation des maquettes',
        date: addDaysISO(today, 1),
        createdAt: now,
      },
      {
        id: uuid(),
        projectId,
        title: 'Mise en ligne',
        date: addDaysISO(today, 15),
        createdAt: now,
      },
    ],
    expenses: [
      { id: uuid(), projectId, label: 'Licence design', amount: 250, date: addDaysISO(today, -4) },
    ],
    trash: [],
    audit: [],
    settings: DEFAULT_SETTINGS,
  };
}
