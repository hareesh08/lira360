import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../app/theme/ThemeProvider';
import { copy } from '../../shared/copy/en';
import { loadQuickLaunchContext, type UserProfile } from '../../shared/storage/preferences';
import { AnimatedPressable } from '../../shared/ui/AnimatedPressable';
import { FadeIn } from '../../shared/ui/FadeIn';
import type { DashboardData } from '../dashboard/types';
import { CalendarCard } from './components/CalendarCard';
import { ProfileCard } from './components/ProfileCard';
import { SettingsModal } from './components/SettingsModal';
import { StreakCard } from './components/StreakCard';

type Props = {
  profile: UserProfile;
  dashboardData: DashboardData;
  notchEnabled: boolean;
  onToggleNotch: (enabled: boolean) => void;
  onUpdateProfile: (next: { name: string; bio: string }) => void;
  onResetProfile: () => void;
};

/**
 * "Me" tab screen: profile bio & identity, streak details, custom calendar,
 * and a Settings modal housing notch cover, appearance, storage, and profile reset.
 */
export function MeScreen({
  profile,
  dashboardData,
  notchEnabled,
  onToggleNotch,
  onUpdateProfile,
  onResetProfile,
}: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const insets = useSafeAreaInsets();
  const [lastLaunchAt, setLastLaunchAt] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    let alive = true;
    loadQuickLaunchContext().then(ctx => {
      if (alive) {
        setLastLaunchAt(ctx.lastLaunchAt);
      }
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        testID="me-screen"
        contentContainerStyle={{
          paddingTop: insets.top + spacing.md,
          paddingLeft: spacing.xl + insets.left,
          paddingRight: spacing.xl + insets.right,
          paddingBottom: 110 + insets.bottom,
          gap: spacing.md,
        }}
        showsVerticalScrollIndicator={false}
      >
        <FadeIn>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ gap: spacing.xs, flex: 1 }}>
              <Text
                style={[type.micro, { color: colors.textMuted }]}
                maxFontSizeMultiplier={1.3}
              >
                {copy.me.eyebrow}
              </Text>
              <Text
                style={[type.hero, { color: colors.text }]}
                accessibilityRole="header"
                maxFontSizeMultiplier={1.2}
              >
                {copy.me.title}
              </Text>
            </View>

            <AnimatedPressable
              onPress={() => setSettingsOpen(true)}
              accessibilityRole="button"
              accessibilityLabel={copy.me.settings.openButton}
              style={{
                width: 48,
                height: 48,
                borderRadius: radius.pill,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 20, color: colors.text }}>⚙</Text>
            </AnimatedPressable>
          </View>
        </FadeIn>

        <FadeIn delay={60}>
          <ProfileCard
            name={profile.name}
            age={profile.age}
            bio={profile.bio}
            completedAt={profile.completedAt}
            onSaveProfile={onUpdateProfile}
          />
        </FadeIn>

        <FadeIn delay={110}>
          <StreakCard data={dashboardData} />
        </FadeIn>

        <FadeIn delay={160}>
          <CalendarCard streakDays={dashboardData.streakDays} />
        </FadeIn>
      </ScrollView>

      <SettingsModal
        visible={settingsOpen}
        notchEnabled={notchEnabled}
        lastLaunchAt={lastLaunchAt}
        onToggleNotch={onToggleNotch}
        onResetProfile={onResetProfile}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}
