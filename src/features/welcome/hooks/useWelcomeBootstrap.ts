import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo } from 'react-native';
import {
  loadQuickLaunchContext,
  recordLaunchTimestamp,
} from '../../../shared/storage/preferences';
import { resolveTimeOfDaySlot, type TimeOfDaySlot } from '../timeTheme';

export type BootstrapPhase = 'spawning' | 'breathing' | 'transitioning' | 'ready';

export interface DashboardSummary {
  spaceName: string;
  goalsCount: number;
  habitsCount: number;
  tasksCount: number;
  rewardsCount: number;
}

interface UseWelcomeBootstrapResult {
  phase: BootstrapPhase;
  reduceMotion: boolean;
  isFirstLaunch: boolean;
  timeSlot: TimeOfDaySlot;
  userName: string | null;
  summary: DashboardSummary | null;
}

const MIN_GENESIS_MS = 450;
const MIN_INTRO_BEAT_MS = 1350;
const MORPH_OUT_MS = 380;

function delay(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise(resolve => {
    if (signal.aborted) {
      resolve();
      return;
    }
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => clearTimeout(timer), { once: true });
  });
}

async function hydrateLocalSpace(
  signal: AbortSignal,
  onQuickContext: (ctx: { isFirstLaunch: boolean; userName: string | null }) => void,
): Promise<{
  summary: DashboardSummary;
  isFirstLaunch: boolean;
  userName: string | null;
}> {
  const quick = await loadQuickLaunchContext();
  if (!signal.aborted) {
    onQuickContext({ isFirstLaunch: quick.isFirstLaunch, userName: quick.userName });
  }

  if (!quick.isFirstLaunch) {
    recordLaunchTimestamp().catch(() => undefined);
  }

  await delay(250, signal);

  return {
    isFirstLaunch: quick.isFirstLaunch,
    userName: quick.userName,
    summary: {
      spaceName: quick.userName ? `${quick.userName}'s Space` : 'Personal Space',
      goalsCount: 0,
      habitsCount: 0,
      tasksCount: 0,
      rewardsCount: 0,
    },
  };
}

/**
 * Coordinates parallel local data hydration (Room/JSON KV quick-ref) with the
 * UI-thread welcome beat. Uses an AbortController and transition guard.
 */
export function useWelcomeBootstrap(): UseWelcomeBootstrapResult {
  const [phase, setPhase] = useState<BootstrapPhase>('spawning');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isFirstLaunch, setIsFirstLaunch] = useState(true);
  const [userName, setUserName] = useState<string | null>(null);
  const [timeSlot] = useState<TimeOfDaySlot>(() => resolveTimeOfDaySlot());
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const hasTransitioned = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    async function runBootstrap(): Promise<void> {
      const reduced = await AccessibilityInfo.isReduceMotionEnabled();
      if (signal.aborted) {
        return;
      }
      setReduceMotion(reduced);

      const introDuration = reduced ? 350 : MIN_INTRO_BEAT_MS;
      const genesisTimer = delay(reduced ? 120 : MIN_GENESIS_MS, signal).then(() => {
        if (!signal.aborted && !hasTransitioned.current) {
          setPhase('breathing');
        }
      });

      const [hydrated] = await Promise.all([
        hydrateLocalSpace(signal, quick => {
          setIsFirstLaunch(quick.isFirstLaunch);
          setUserName(quick.userName);
        }),
        delay(introDuration, signal),
        genesisTimer,
      ]);

      if (signal.aborted || hasTransitioned.current) {
        return;
      }

      hasTransitioned.current = true;
      setIsFirstLaunch(hydrated.isFirstLaunch);
      setUserName(hydrated.userName);
      setSummary(hydrated.summary);
      setPhase('transitioning');

      await delay(reduced ? 120 : MORPH_OUT_MS, signal);
      if (!signal.aborted) {
        setPhase('ready');
      }
    }

    runBootstrap().catch(() => {
      if (!signal.aborted) {
        setPhase('ready');
      }
    });

    return () => {
      controller.abort();
    };
  }, []);

  return { phase, reduceMotion, isFirstLaunch, timeSlot, userName, summary };
}
