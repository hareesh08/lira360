import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { WelcomeScreen } from '../features/welcome/WelcomeScreen';
import { useWelcomeBootstrap } from '../features/welcome/hooks/useWelcomeBootstrap';
import { ErrorBoundary } from '../shared/ui/ErrorBoundary';
import { Root } from './Root';

/**
 * Application shell: shows the Welcome screen (Life Born on 1st launch,
 * time-of-day theme on returning launches) while local storage hydrates,
 * then hands off to Root.
 */
export default function App(): React.JSX.Element {
  const { phase, reduceMotion, isFirstLaunch, timeSlot, userName } =
    useWelcomeBootstrap();

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        {phase === 'ready' ? (
          <Root />
        ) : (
          <WelcomeScreen
            phase={phase}
            reduceMotion={reduceMotion}
            isFirstLaunch={isFirstLaunch}
            timeSlot={timeSlot}
            userName={userName}
          />
        )}
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
