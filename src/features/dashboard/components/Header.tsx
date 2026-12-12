import React from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { ThemeToggle } from '../../../shared/ui/ThemeToggle';
import type { Workspace } from '../types';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';

type Props = {
  name: string;
  greeting: string;
  dateLabel: string;
  streakDays: number;
  workspaces: readonly Workspace[];
  activeWorkspaceId: string;
  onSelectWorkspace: (id: string) => void;
};

/**
 * Header hierarchy: a quiet "Today" eyebrow, the workspace switcher, a loud date
 * line, a time-based greeting, then the person's name as the screen title.
 * Streak and theme are round controls in the top row.
 */
export function Header({
  name,
  greeting,
  dateLabel,
  streakDays,
  workspaces,
  activeWorkspaceId,
  onSelectWorkspace,
}: Props) {
  const theme = useTheme();
  const { colors, spacing, type } = theme;
  const title = name.trim() || 'You';

  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text
          style={[type.micro, { color: colors.textMuted, flexShrink: 1 }]}
          numberOfLines={1}
          maxFontSizeMultiplier={1.3}
        >
          {copy.dashboard.title}
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.streakBg,
              alignItems: 'center',
              justifyContent: 'center',
            }}
            accessibilityLabel={copy.dashboard.streak(streakDays)}
            testID="dashboard-streak"
          >
            <Text style={{ fontSize: 11, lineHeight: 13 }} maxFontSizeMultiplier={1.2}>
              🔥
            </Text>
            <Text
              style={{ color: colors.streakText, fontSize: 13, lineHeight: 15, fontWeight: '800' }}
              maxFontSizeMultiplier={1.2}
              numberOfLines={1}
            >
              {streakDays}
            </Text>
          </View>

          <ThemeToggle />
        </View>
      </View>

      <View style={{ marginTop: spacing.xs, alignItems: 'flex-start' }}>
        <WorkspaceSwitcher
          workspaces={workspaces}
          activeId={activeWorkspaceId}
          onSelect={onSelectWorkspace}
        />
      </View>

      <Text
        style={{
          color: colors.text,
          fontSize: 18,
          lineHeight: 24,
          fontWeight: '600',
          letterSpacing: -0.2,
          marginTop: spacing.md,
        }}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {dateLabel}
      </Text>

      <Text
        style={{
          color: colors.textMuted,
          fontSize: 15,
          lineHeight: 20,
          fontWeight: '600',
          letterSpacing: -0.1,
          marginTop: spacing.md,
        }}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {`${greeting},`}
      </Text>

      <Text
        style={[type.hero, { color: colors.text }]}
        accessibilityRole="header"
        maxFontSizeMultiplier={1.2}
        numberOfLines={1}
      >
        {title}
      </Text>
    </View>
  );
}
