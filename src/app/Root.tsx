import React, { useEffect, useState, type ReactNode } from 'react';
import { StatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DashboardScreen } from '../features/dashboard/DashboardScreen';
import { OnboardingFlow } from '../features/onboarding/OnboardingFlow';
import {
  clearProfile,
  loadProfile,
  saveProfile,
  type UserProfile,
} from '../shared/storage/preferences';
import { ThemeProvider, useThemeController } from './theme/ThemeProvider';

type GateState =
  | { status: 'loading' }
  | { status: 'onboarding' }
  | { status: 'age'; profile: UserProfile }
  | { status: 'ready'; profile: UserProfile };

type GateProps = {
  fallback?: ReactNode;
};

/**
 * First-run gate: shows onboarding until a profile is stored, then the dashboard.
 * App.tsx only needs to render <Root />.
 */
function Gate({ fallback }: GateProps) {
  const { theme, scheme } = useThemeController();
  const [state, setState] = useState<GateState>({ status: 'loading' });

  useEffect(() => {
    let alive = true;
    loadProfile().then(profile => {
      if (!alive) {
        return;
      }
      if (!profile) {
        setState({ status: 'onboarding' });
        return;
      }
      // Profiles saved before the age step exist: ask once for the age only.
      setState(
        profile.age === null
          ? { status: 'age', profile }
          : { status: 'ready', profile },
      );
    });
    return () => {
      alive = false;
    };
  }, []);

  const complete = (name: string, age: number) => {
    const profile: UserProfile = { name, age, completedAt: new Date().toISOString() };
    setState({ status: 'ready', profile });
    void saveProfile(profile);
  };

  const completeAge = (name: string, age: number) => {
    setState(prev => {
      if (prev.status !== 'age') {
        return prev;
      }
      const nextProfile: UserProfile = { ...prev.profile, name, age };
      void saveProfile(nextProfile);
      return { status: 'ready', profile: nextProfile };
    });
  };

  const updateProfile = (next: { name: string; bio: string }) => {
    setState(prev => {
      if (prev.status !== 'ready') {
        return prev;
      }
      const nextProfile: UserProfile = {
        ...prev.profile,
        name: next.name,
        bio: next.bio,
      };
      void saveProfile(nextProfile);
      return { status: 'ready', profile: nextProfile };
    });
  };

  const resetProfile = () => {
    setState({ status: 'onboarding' });
    void clearProfile();
  };

  return (
    <>
      <StatusBar barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'} />
      {state.status === 'loading' ? (
        fallback ?? <View style={{ flex: 1, backgroundColor: theme.colors.bg }} />
      ) : state.status === 'onboarding' ? (
        <OnboardingFlow onComplete={complete} />
      ) : state.status === 'age' ? (
        <OnboardingFlow
          initialName={state.profile.name}
          startAtAge
          onComplete={completeAge}
        />
      ) : (
        <DashboardScreen
          name={state.profile.name}
          profile={state.profile}
          onUpdateProfile={updateProfile}
          onResetProfile={resetProfile}
        />
      )}
    </>
  );
}

export function Root({ fallback }: GateProps) {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <Gate fallback={fallback} />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
