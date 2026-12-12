/**
 * View models for the Today screen. Nothing here is fitness-shaped: the product
 * loop is spaces -> goals -> tasks/habits -> streak -> points.
 */

/** Palette keys a track may paint itself with; resolved through the theme. */
export type Accent = 'coral' | 'lime' | 'sky';

/**
 * One ring in the hero card. Tracks are planning horizons rather than spaces:
 * a long-term goal (coral), a short-term goal (lime), and today's tasks (sky).
 */
export type FocusTrack = {
  /** Stable id, e.g. `long-term`. */
  id: string;
  /** Horizon name shown in the legend, e.g. `Long-term goal`. */
  label: string;
  /** Theme token that colours the ring and its legend marker. */
  accent: Accent;
  value: number;
  goal: number;
  unit: string;
};

/**
 * A selectable workspace. The Today screen shows one workspace at a time; the
 * dashboard data below is scoped to whichever workspace is active.
 */
export type Workspace = {
  /** Stable id, e.g. `personal`. */
  id: string;
  /** Display name in the switcher, e.g. `Personal`. */
  name: string;
  /** Theme token that colours the workspace dot. */
  accent: Accent;
};

export type TaskSummary = {
  closed: number;
  planned: number;
};

export type HabitSummary = {
  kept: number;
  total: number;
  lastCheckIn: string;
};

export type WeekMode = 'tasks' | 'points' | 'habits';

export type WeekDay = {
  label: string;
  value: number;
};

export type WeekSeries = {
  goal: number;
  unit: string;
  days: readonly WeekDay[];
};

export type DashboardData = {
  streakDays: number;
  /** Long-term goal, short-term goal, and tasks, drawn as concentric rings. */
  focus: readonly FocusTrack[];
  tasks: TaskSummary;
  points: number;
  habits: HabitSummary;
  week: Record<WeekMode, WeekSeries>;
};
