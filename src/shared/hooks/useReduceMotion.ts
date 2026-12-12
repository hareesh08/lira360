import { AccessibilityInfo } from 'react-native';
import { useEffect, useState } from 'react';

/** Tracks the OS "reduce motion" setting so decorative loops can be skipped. */
export function useReduceMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let alive = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then(enabled => {
        if (alive) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {
        // Leave the default (motion enabled) when the platform cannot answer.
      });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      enabled => setReduceMotion(enabled),
    );

    return () => {
      alive = false;
      subscription.remove();
    };
  }, []);

  return reduceMotion;
}
