import type { ThemeMode } from '../../app/theme/tokens';
import NativeLocalStore from '../../specs/NativeLocalStore';

export type KeyValueStore = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
  removeItem?: (key: string) => Promise<void>;
};

const fallbackMap = new Map<string, string>();

const memoryStore: KeyValueStore = {
  async getItem(key) {
    return fallbackMap.get(key) ?? null;
  },
  async setItem(key, value) {
    fallbackMap.set(key, value);
  },
  async removeItem(key) {
    fallbackMap.delete(key);
  },
};

const kvStore: KeyValueStore = NativeLocalStore
  ? {
      getItem: key => NativeLocalStore!.getQuickValue(key),
      setItem: (key, value) => NativeLocalStore!.setQuickValue(key, value),
      removeItem: key => NativeLocalStore!.removeQuickValue(key),
    }
  : memoryStore;

const PROFILE_KEY = 'lira.profile.v1';
const BIO_KEY = 'lira.bio.v1';
const THEME_KEY = 'lira.theme.v1';
const WORKSPACE_KEY = 'lira.workspace.v1';
const NOTCH_KEY = 'lira.notchEnabled.v1';
const HAS_LAUNCHED_KEY = 'lira.hasLaunchedBefore.v1';
const USER_NAME_KEY = 'lira.userName.v1';
const LAST_LAUNCH_AT_KEY = 'lira.lastLaunchAt.v1';

export type UserProfile = {
  name: string;
  /** Collected once in onboarding; null for profiles created before the age step. */
  age: number | null;
  completedAt: string;
  bio?: string;
};

export type QuickLaunchContext = {
  isFirstLaunch: boolean;
  userName: string | null;
  lastLaunchAt: string | null;
};

function safeJsonParse<T>(raw: string | null): T | null {
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function syncProfileToLocalStorage(profile: UserProfile): Promise<void> {
  const ops: Promise<void>[] = [
    kvStore.setItem(PROFILE_KEY, JSON.stringify(profile)),
    kvStore.setItem(HAS_LAUNCHED_KEY, 'true'),
    kvStore.setItem(USER_NAME_KEY, JSON.stringify(profile.name)),
  ];
  if (typeof profile.bio === 'string') {
    ops.push(kvStore.setItem(BIO_KEY, JSON.stringify(profile.bio)));
  }
  await Promise.all(ops);
}

async function readProfileFromLocalStorage(): Promise<UserProfile | null> {
  const parsed = safeJsonParse<Partial<UserProfile>>(await kvStore.getItem(PROFILE_KEY));
  const savedBio = safeJsonParse<string>(await kvStore.getItem(BIO_KEY));
  const resolvedBio =
    typeof parsed?.bio === 'string'
      ? parsed.bio
      : typeof savedBio === 'string'
        ? savedBio
        : undefined;

  if (parsed && typeof parsed.name === 'string' && parsed.name.trim().length > 0) {
    return {
      name: parsed.name,
      age: normalizeStoredAge(parsed.age),
      completedAt: typeof parsed.completedAt === 'string' ? parsed.completedAt : '',
      ...(resolvedBio !== undefined ? { bio: resolvedBio } : {}),
    };
  }

  const quickName = safeJsonParse<string>(await kvStore.getItem(USER_NAME_KEY));
  if (typeof quickName === 'string' && quickName.trim().length > 0) {
    return {
      name: quickName,
      age: null,
      completedAt: '',
      ...(resolvedBio !== undefined ? { bio: resolvedBio } : {}),
    };
  }

  return null;
}

/** Guards against tampered JSON: a stored age must be a positive whole number. */
function normalizeStoredAge(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value > 0 ? value : null;
}

/**
 * Cache-aside profile lookup:
 * 1) Check local JSON key-value storage first.
 * 2) If name is null/missing, query Room DB.
 * 3) If found in Room DB, backfill local storage and return it to the app.
 */
export async function loadProfile(): Promise<UserProfile | null> {
  const cached = await readProfileFromLocalStorage();
  if (cached) {
    return cached;
  }

  if (NativeLocalStore) {
    try {
      const record = await NativeLocalStore.getUserProfile();
      if (record && typeof record.name === 'string' && record.name.trim().length > 0) {
        const profile: UserProfile = {
          name: record.name,
          // Room v1 stores name + timestamps only; age rides in the KV profile.
          age: null,
          completedAt: record.completedAt,
        };
        await syncProfileToLocalStorage(profile);
        return profile;
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Persists the user profile to Room DB and updates local JSON key-value storage.
 */
export async function saveProfile(profile: UserProfile): Promise<void> {
  if (NativeLocalStore) {
    await NativeLocalStore.saveUserProfile(profile.name, profile.completedAt);
  }
  await syncProfileToLocalStorage(profile);
}

/**
 * Clears the stored user profile from Room DB and local JSON key-value storage.
 */
export async function clearProfile(): Promise<void> {
  if (NativeLocalStore) {
    await NativeLocalStore.clearUserProfile();
  }
  await Promise.all([
    kvStore.removeItem?.(PROFILE_KEY),
    kvStore.removeItem?.(BIO_KEY),
    kvStore.removeItem?.(USER_NAME_KEY),
    kvStore.removeItem?.(HAS_LAUNCHED_KEY),
    kvStore.removeItem?.(LAST_LAUNCH_AT_KEY),
  ]);
}

export async function loadThemeMode(): Promise<ThemeMode | null> {
  const raw = await kvStore.getItem(THEME_KEY);
  const parsed = safeJsonParse<string>(raw) ?? raw;
  return parsed === 'light' || parsed === 'dark' || parsed === 'system' ? parsed : null;
}

export async function saveThemeMode(mode: ThemeMode): Promise<void> {
  await kvStore.setItem(THEME_KEY, JSON.stringify(mode));
}

export async function loadNotchEnabled(): Promise<boolean> {
  const raw = await kvStore.getItem(NOTCH_KEY);
  const parsed = safeJsonParse<boolean>(raw);
  return typeof parsed === 'boolean' ? parsed : true;
}

export async function saveNotchEnabled(enabled: boolean): Promise<void> {
  await kvStore.setItem(NOTCH_KEY, JSON.stringify(enabled));
}

/** Last workspace the user picked; null means "never chosen, use the default". */
export async function loadActiveWorkspaceId(): Promise<string | null> {
  const raw = await kvStore.getItem(WORKSPACE_KEY);
  const parsed = safeJsonParse<string>(raw) ?? raw;
  return typeof parsed === 'string' && parsed.trim().length > 0 ? parsed : null;
}

export async function saveActiveWorkspaceId(id: string): Promise<void> {
  await kvStore.setItem(WORKSPACE_KEY, JSON.stringify(id));
}

/**
 * Bootstraps launch context using local JSON KV first; if userName is null,
 * queries Room DB and backfills local storage when a profile exists.
 */
export async function loadQuickLaunchContext(): Promise<QuickLaunchContext> {
  let snapshot: Record<string, string> = {};

  if (NativeLocalStore) {
    try {
      const raw = await NativeLocalStore.getQuickSnapshot();
      snapshot = safeJsonParse<Record<string, string>>(raw) ?? {};
    } catch {
      snapshot = {};
    }
  } else {
    snapshot = Object.fromEntries(fallbackMap.entries());
  }

  const hasLaunched = safeJsonParse<boolean>(snapshot[HAS_LAUNCHED_KEY] ?? null) === true;
  const cachedName = safeJsonParse<string>(snapshot[USER_NAME_KEY] ?? null);
  const lastLaunchAt = safeJsonParse<string>(snapshot[LAST_LAUNCH_AT_KEY] ?? null);

  if (typeof cachedName === 'string' && cachedName.trim().length > 0) {
    return {
      isFirstLaunch: !hasLaunched,
      userName: cachedName,
      lastLaunchAt: typeof lastLaunchAt === 'string' ? lastLaunchAt : null,
    };
  }

  // Local storage has no name: query Room DB and backfill local storage if found.
  if (NativeLocalStore) {
    try {
      const record = await NativeLocalStore.getUserProfile();
      if (record && typeof record.name === 'string' && record.name.trim().length > 0) {
        await syncProfileToLocalStorage({
          name: record.name,
          age: null,
          completedAt: record.completedAt,
        });
        return {
          isFirstLaunch: false,
          userName: record.name,
          lastLaunchAt: typeof lastLaunchAt === 'string' ? lastLaunchAt : null,
        };
      }
    } catch {
      // Fall through to first-launch state.
    }
  }

  return {
    isFirstLaunch: !hasLaunched,
    userName: null,
    lastLaunchAt: typeof lastLaunchAt === 'string' ? lastLaunchAt : null,
  };
}

export async function recordLaunchTimestamp(isoNow: string = new Date().toISOString()): Promise<void> {
  await kvStore.setItem(LAST_LAUNCH_AT_KEY, JSON.stringify(isoNow));
}
