/**
 * Single source of user-facing copy.
 * TODO(verify): replace with an i18n runtime once localization is in scope.
 */
export const copy = {
  onboarding: {
    brand: 'Lira360',
    step: (current: number, total: number) => `Step ${current} of ${total}`,
    name: {
      eyebrow: 'Your space, your pace',
      title: 'What should we\ncall you?',
      subtitle: 'This is how Lira360 greets you. You can change it later.',
      placeholder: 'Your first name',
      inputLabel: 'Your name',
      counter: (length: number, max: number) => `${length}/${max}`,
      hint: 'At least 2 characters',
      cta: 'Continue',
    },
    age: {
      eyebrow: 'A little context',
      title: 'How old\nare you?',
      subtitle: 'Age stays on this device. It helps Lira360 pace goals you can keep.',
      placeholder: 'Your age',
      inputLabel: 'Your age',
      hint: (min: number, max: number) => `${min} to ${max}`,
      invalid: (min: number, max: number) => `Enter an age from ${min} to ${max}`,
      cta: 'Continue',
    },
    welcome: {
      eyebrow: 'You are in',
      title: 'Welcome,',
      subtitle: 'Your space is ready. Spaces, goals and habits, one day at a time.',
      chips: ['Spaces, goals, habits', 'Everything stays on device', 'Starts today'],
      cta: 'Enter my space',
      editDetails: 'Not you? Edit details',
    },
  },
  dashboard: {
    date: (weekday: string, month: string, day: number) => `${weekday}, ${month} ${day}`,
    title: 'Today',
    streak: (days: number) => `${days} day streak`,
    workspace: {
      switchLabel: (name: string) => `Workspace: ${name}. Switch workspace`,
      menuTitle: 'Switch workspace',
      close: 'Close workspace menu',
      option: (name: string, selected: boolean) =>
        selected ? `${name}, current workspace` : `Switch to ${name}`,
    },
    rings: {
      title: "Today's focus",
      caption: (onTrack: number) => {
        if (onTrack >= 3) {
          return 'All three on track. Clean sweep.';
        }
        if (onTrack === 2) {
          return 'Two on track. One to go.';
        }
        if (onTrack === 1) {
          return 'One on track. Two to go.';
        }
        return 'Nothing on track yet. Start with one task.';
      },
      progressLabel: (label: string, done: number, goal: number, unit: string) =>
        `${label}: ${done} of ${goal} ${unit}`,
      centerLabel: 'On track',
    },
    metrics: {
      tasks: 'Tasks',
      points: 'Points',
      habits: 'Habits',
      planned: (planned: number) => `/ ${planned}`,
      pointsUnit: 'pts',
      lastCheckIn: (time: string) => `last check-in ${time}`,
    },
    week: {
      title: 'This week',
      avgFor: (unit: string) => `avg ${unit} a day`,
      range: (from: string, to: string, hits: number, days: number) =>
        `${from} to ${to} · goal hit ${hits} of ${days}`,
      tabs: ['Tasks', 'Points', 'Habits'] as const,
      barLabel: (day: string, value: string) => `${day}: ${value}`,
    },
    tabs: ['Home', 'Spaces', 'Goals', 'Me'] as const,
    theme: {
      toLight: 'Switch to light theme',
      toDark: 'Switch to dark theme',
      label: 'Theme',
    },
  },
  me: {
    eyebrow: 'Your offline identity',
    title: 'Me',
    ageLabel: 'Age',
    ageUnknown: 'Not set',
    years: (age: number) => `${age} years old`,
    profile: {
      memberSince: (date: string) => `Started ${date}`,
      memberSinceFallback: 'On-device profile',
      editName: 'Edit profile',
      saveName: 'Save',
      cancelEdit: 'Cancel',
      namePlaceholder: 'Your first name',
      nameHint: 'At least 2 characters',
      bioLabel: 'Bio',
      bioPlaceholder: 'Add a short bio about your focus or goals...',
      bioEmpty: 'No bio yet. Tap Edit profile to add one.',
      savedFeedback: 'Profile updated on device',
    },
    streak: {
      title: 'Streak & momentum',
      daysLabel: (days: number) => `${days} day streak`,
      subtitle: 'Keep closing at least one focus space each day.',
      tasksStat: 'Tasks closed',
      habitsStat: 'Habits kept',
      pointsStat: 'Points today',
    },
    calendar: {
      title: 'Calendar',
      prevMonth: 'Previous month',
      nextMonth: 'Next month',
      weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const,
      todayBadge: 'Today',
      streakBadge: 'Streak day',
      defaultBadge: 'No check-in logged',
    },
    settings: {
      openButton: 'Open settings',
      closeButton: 'Close settings',
      title: 'Settings',
      subtitle: 'Display and cutout preferences',
      notchTitle: 'Notch cover',
      notchSubtitle: 'Keep a solid background behind the top status bar and camera cutout.',
      notchOn: 'On',
      notchOff: 'Off',
    },
    appearance: {
      title: 'Appearance',
      subtitle: 'Choose how Lira360 looks across your day.',
      options: [
        { mode: 'system', label: 'System' },
        { mode: 'light', label: 'Light' },
        { mode: 'dark', label: 'Dark' },
      ] as const,
    },
    storage: {
      title: 'On-device storage',
      subtitle: 'Your profile stays offline in Room SQLite and JSON quick storage.',
      lastLaunchLabel: 'Last launch',
      lastLaunchNever: 'Current session',
      syncStatusLabel: 'Storage mode',
      syncStatusValue: '100% on-device',
    },
    reset: {
      title: 'Reset local profile',
      subtitle: 'Clears your saved name so you can re-run onboarding.',
      button: 'Reset profile',
      confirmPrompt: 'Tap confirm to clear your on-device name and restart setup.',
      confirmButton: 'Confirm reset',
      cancelButton: 'Keep profile',
    },
  },
} as const;
