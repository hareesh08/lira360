import React from 'react';
import { Modal, ScrollView, Text, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import { AppearanceCard } from './AppearanceCard';
import { StorageCard } from './StorageCard';

type Props = {
  visible: boolean;
  notchEnabled: boolean;
  lastLaunchAt: string | null;
  onToggleNotch: (enabled: boolean) => void;
  onResetProfile: () => void;
  onClose: () => void;
};

/**
 * Settings modal opened from the Me page header.
 * Houses Notch cover, Appearance, On-device storage, and Reset profile.
 */
export function SettingsModal({
  visible,
  notchEnabled,
  lastLaunchAt,
  onToggleNotch,
  onResetProfile,
  onClose,
}: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: colors.overlay,
          justifyContent: 'center',
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.xxl,
        }}
        testID="me-settings-modal"
      >
        <View
          style={{
            maxHeight: '88%',
            backgroundColor: colors.elevated,
            borderRadius: radius.xl,
            borderWidth: 1,
            borderColor: colors.borderStrong,
            overflow: 'hidden',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: spacing.xl,
              paddingTop: spacing.xl,
              paddingBottom: spacing.md,
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
            }}
          >
            <View style={{ gap: 2, flex: 1 }}>
              <Text style={[type.title, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
                {copy.me.settings.title}
              </Text>
              <Text style={[type.body, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
                {copy.me.settings.subtitle}
              </Text>
            </View>

            <AnimatedPressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel={copy.me.settings.closeButton}
              style={{
                width: 48,
                height: 48,
                borderRadius: radius.pill,
                backgroundColor: colors.surfaceAlt,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.2}>
                ✕
              </Text>
            </AnimatedPressable>
          </View>

          <ScrollView
            contentContainerStyle={{
              padding: spacing.xl,
              gap: spacing.md,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: radius.xl,
                borderWidth: 1,
                borderColor: colors.border,
                padding: spacing.xl,
                gap: spacing.md,
              }}
            >
              <View style={{ gap: 4 }}>
                <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.3}>
                  {copy.me.settings.notchTitle}
                </Text>
                <Text style={[type.body, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
                  {copy.me.settings.notchSubtitle}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  gap: spacing.sm,
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: radius.pill,
                  padding: 4,
                }}
                accessibilityRole="radiogroup"
              >
                {[
                  { value: true, label: copy.me.settings.notchOn },
                  { value: false, label: copy.me.settings.notchOff },
                ].map(opt => {
                  const selected = notchEnabled === opt.value;
                  return (
                    <AnimatedPressable
                      key={opt.label}
                      onPress={() => onToggleNotch(opt.value)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      accessibilityLabel={`${copy.me.settings.notchTitle} ${opt.label}`}
                      style={{
                        flex: 1,
                        minHeight: 48,
                        borderRadius: radius.pill,
                        backgroundColor: selected ? colors.limeSoft : 'transparent',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Text
                        style={[
                          type.label,
                          { color: selected ? colors.lime : colors.textMuted },
                        ]}
                        maxFontSizeMultiplier={1.3}
                      >
                        {opt.label}
                      </Text>
                    </AnimatedPressable>
                  );
                })}
              </View>
            </View>

            <AppearanceCard />

            <StorageCard
              lastLaunchAt={lastLaunchAt}
              onResetProfile={() => {
                onClose();
                onResetProfile();
              }}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
