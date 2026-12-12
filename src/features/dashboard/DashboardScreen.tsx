import React, { useEffect, useMemo, useState } from 'react';
import { BackHandler, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../app/theme/ThemeProvider';
import { copy } from '../../shared/copy/en';
import {
  loadActiveWorkspaceId,
  loadNotchEnabled,
  saveActiveWorkspaceId,
  saveNotchEnabled,
  type UserProfile,
} from '../../shared/storage/preferences';
import { FadeIn } from '../../shared/ui/FadeIn';
import { MeScreen } from '../me';
import { DEFAULT_WORKSPACE_ID, MOCK_DASHBOARD, MOCK_WORKSPACES } from './data/mock';
import { formatDateParts, greetingFor } from './derive';
import type { Workspace } from './types';
import { Header } from './components/Header';
import { HeroCard } from './components/HeroCard';
import { MetricRow } from './components/MetricRow';
import { TabBar } from './components/TabBar';
import { WeekCard } from './components/WeekCard';

const ME_TAB_INDEX = 3;
const NOOP = () => {};

type Props = {
  name: string;
  profile?: UserProfile;
  workspaces?: readonly Workspace[];
  onUpdateProfile?: (next: { name: string; bio: string }) => void;
  onResetProfile?: () => void;
};

export function DashboardScreen({
  name,
  profile,
  workspaces = MOCK_WORKSPACES,
  onUpdateProfile = NOOP,
  onResetProfile = NOOP,
}: Props) {
  const theme = useTheme();
  const { colors, spacing } = theme;
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState(0);
  const [notchEnabled, setNotchEnabled] = useState(true);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(DEFAULT_WORKSPACE_ID);
  const now = useMemo(() => new Date(), []);
  const { weekday, month, day } = formatDateParts(now);
  const dateLabel = copy.dashboard.date(weekday, month, day);
  const greeting = greetingFor(now.getHours());
  const data = MOCK_DASHBOARD;
  const activeProfile: UserProfile = profile ?? { name, age: null, completedAt: '' };

  useEffect(() => {
    let alive = true;
    Promise.all([loadNotchEnabled(), loadActiveWorkspaceId()]).then(([notch, workspaceId]) => {
      if (!alive) {
        return;
      }
      setNotchEnabled(notch);
      if (workspaceId && workspaces.some(workspace => workspace.id === workspaceId)) {
        setActiveWorkspaceId(workspaceId);
      }
    });
    return () => {
      alive = false;
    };
  }, [workspaces]);

  const handleToggleNotch = (enabled: boolean) => {
    setNotchEnabled(enabled);
    void saveNotchEnabled(enabled);
  };

  const handleSelectWorkspace = (id: string) => {
    setActiveWorkspaceId(id);
    void saveActiveWorkspaceId(id);
  };

  useEffect(() => {
    if (tab === 0) {
      return;
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setTab(0);
      return true;
    });
    return () => sub.remove();
  }, [tab]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }} testID="dashboard-screen">
      {tab === ME_TAB_INDEX ? (
        <MeScreen
          profile={activeProfile}
          dashboardData={data}
          notchEnabled={notchEnabled}
          onToggleNotch={handleToggleNotch}
          onUpdateProfile={onUpdateProfile}
          onResetProfile={onResetProfile}
        />
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingTop: insets.top + spacing.md,
            paddingLeft: spacing.xl + insets.left,
            paddingRight: spacing.xl + insets.right,
            paddingBottom: 110 + insets.bottom,
          }}
          showsVerticalScrollIndicator={false}
        >
          <FadeIn>
            <Header
              name={name}
              greeting={greeting}
              dateLabel={dateLabel}
              streakDays={data.streakDays}
              workspaces={workspaces}
              activeWorkspaceId={activeWorkspaceId}
              onSelectWorkspace={handleSelectWorkspace}
            />
          </FadeIn>

          <FadeIn delay={90} style={{ marginTop: spacing.md }}>
            <HeroCard tracks={data.focus} />
          </FadeIn>

          <FadeIn delay={160} style={{ marginTop: spacing.sm }}>
            <MetricRow tasks={data.tasks} points={data.points} habits={data.habits} />
          </FadeIn>

          <FadeIn delay={230} style={{ marginTop: spacing.sm }}>
            <WeekCard week={data.week} now={now} />
          </FadeIn>
        </ScrollView>
      )}

      {/* Covers the status bar / notch cutout so scrolled content never collides with it. */}
      {notchEnabled && insets.top > 0 ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: insets.top,
            backgroundColor: colors.bg,
          }}
        />
      ) : null}

      <TabBar
        active={tab}
        onChange={setTab}
        bottom={insets.bottom}
        left={insets.left}
        right={insets.right}
      />
    </View>
  );
}
