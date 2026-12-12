import type { DashboardData, Workspace } from '../types';

const LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;

/** Workspace a fresh install starts in. */
export const DEFAULT_WORKSPACE_ID = 'personal';

/**
 * Static workspace list so the switcher renders before a workspace store exists.
 * Trim to `[personal]` when only the real workspace should appear.
 */
export const MOCK_WORKSPACES: readonly Workspace[] = [
  { id: 'personal', name: 'Personal', accent: 'lime' },
  { id: 'study', name: 'Study', accent: 'sky' },
  { id: 'work', name: 'Work', accent: 'coral' },
];

function days(values: readonly number[]) {
  return LABELS.map((label, index) => ({ label, value: values[index] }));
}

/** Static mock feed so the dashboard renders before the data layer exists. */
export const MOCK_DASHBOARD: DashboardData = {
  streakDays: 12,
  // One ring per planning horizon: long-term goal, short-term goal, tasks.
  focus: [
    { id: 'long-term', label: 'Long-term goal', accent: 'coral', value: 2, goal: 5, unit: 'milestones' },
    { id: 'short-term', label: 'Short-term goal', accent: 'lime', value: 3, goal: 3, unit: 'goals' },
    { id: 'tasks', label: 'Tasks', accent: 'sky', value: 7, goal: 9, unit: 'tasks' },
  ],
  tasks: { closed: 7, planned: 9 },
  points: 120,
  habits: { kept: 4, total: 6, lastCheckIn: '21:40' },
  week: {
    tasks: {
      goal: 8,
      unit: 'tasks',
      days: days([6, 8, 5, 9, 7, 10, 7]),
    },
    points: {
      goal: 100,
      unit: 'pts',
      days: days([80, 120, 60, 140, 90, 130, 120]),
    },
    habits: {
      goal: 5,
      unit: 'habits',
      days: days([4, 6, 3, 5, 5, 6, 4]),
    },
  },
};

/** Tasks closed per part of the day (relative shape only). */
export const MOCK_TASK_TRACE = [0.35, 0.55, 0.42, 0.7, 0.5, 0.86, 1];

/** Points earned across the day; shape only, for the sparkline. */
export const MOCK_POINT_TRACE = [
  0.2, 0.2, 0.25, 0.5, 0.2, -0.4, 0.95, -0.6, 0.2, 0.3, 0.2, 0.15, 0.4, 0.2, 0.1, 0.25, 0.3, 0.2,
  0.2, 0.2,
];

/** Habit check-in heights across the day, lightest to strongest. */
export const MOCK_HABIT_TRACE = [0.35, 0.7, 0.95, 0.6, 0.9, 1, 0.75, 0.45, 0.8, 0.55, 0.9, 0.4];
