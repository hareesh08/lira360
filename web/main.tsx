import React from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '../src/app/theme/ThemeProvider';
import { MOCK_DASHBOARD } from '../src/features/dashboard/data/mock';
import { DashboardScreen } from '../src/features/dashboard/DashboardScreen';
import { MeScreen } from '../src/features/me';
import { OnboardingFlow } from '../src/features/onboarding/OnboardingFlow';
import { SafeAreaProvider, type EdgeInsets } from './safeArea';

/**
 * Preview entry. Runs inside a 412x892 iframe so `useWindowDimensions()` matches
 * a phone; the query string picks the screen and whether cutout insets apply.
 */

const params = new URLSearchParams(window.location.search);
const requested = params.get('screen');
const screen = requested === 'onboarding' || requested === 'me' ? requested : 'today';
const hasNotch = params.get('notch') === '1';

const insets: EdgeInsets = hasNotch
  ? { top: 44, bottom: 24, left: 0, right: 0 }
  : { top: 0, bottom: 0, left: 0, right: 0 };

const previewProfile = {
  name: 'Maya',
  age: 28,
  completedAt: '2026-12-12T10:00:00.000Z',
};

const host = document.getElementById('root');
if (!host) {
  throw new Error('Preview root element is missing');
}

createRoot(host).render(
  <SafeAreaProvider initialMetrics={{ insets }}>
    <ThemeProvider>
      {screen === 'onboarding' ? (
        <OnboardingFlow
          onComplete={() => {
            window.location.search = '?screen=today&notch=' + (hasNotch ? '1' : '0');
          }}
        />
      ) : screen === 'me' ? (
        <MeScreen
          profile={previewProfile}
          dashboardData={MOCK_DASHBOARD}
          notchEnabled={hasNotch}
          onToggleNotch={() => {}}
          onUpdateProfile={() => {}}
          onResetProfile={() => {}}
        />
      ) : (
        <DashboardScreen name={previewProfile.name} profile={previewProfile} />
      )}
    </ThemeProvider>
  </SafeAreaProvider>,
);
