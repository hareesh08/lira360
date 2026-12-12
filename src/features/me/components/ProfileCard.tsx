import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { useTheme } from '../../../app/theme/ThemeProvider';
import { copy } from '../../../shared/copy/en';
import { AnimatedPressable } from '../../../shared/ui/AnimatedPressable';
import {
  NAME_MAX,
  displayName,
  isValidName,
  normalizeName,
} from '../../onboarding/nameRules';
import { BIO_MAX, normalizeBio } from '../calendarUtils';
import { formatShortDate } from '../formatProfileMeta';

type Props = {
  name: string;
  /** Collected once in onboarding; older profiles may still be null. */
  age?: number | null;
  bio?: string;
  completedAt: string;
  onSaveProfile: (next: { name: string; bio: string }) => void;
};

/**
 * Displays the user's on-device identity and bio with inline editing.
 */
export function ProfileCard({ name, age, bio, completedAt, onSaveProfile }: Props) {
  const theme = useTheme();
  const { colors, spacing, radius, type } = theme;
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(name);
  const [draftBio, setDraftBio] = useState(bio ?? '');
  const [savedNotice, setSavedNotice] = useState(false);

  const initial = name.trim().charAt(0).toUpperCase() || 'L';
  const startedDate = formatShortDate(completedAt);
  const subtitle = startedDate
    ? copy.me.profile.memberSince(startedDate)
    : copy.me.profile.memberSinceFallback;

  const trimmedBio = (bio ?? '').trim();
  const nextCleanBio = draftBio.trim();
  const hasChanges =
    displayName(draftName) !== name || nextCleanBio !== trimmedBio;
  const canSave = isValidName(draftName) && hasChanges;

  const startEdit = () => {
    setDraftName(name);
    setDraftBio(bio ?? '');
    setSavedNotice(false);
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraftName(name);
    setDraftBio(bio ?? '');
    setEditing(false);
  };

  const submitEdit = () => {
    if (!isValidName(draftName)) {
      return;
    }
    onSaveProfile({
      name: displayName(draftName),
      bio: nextCleanBio,
    });
    setEditing(false);
    setSavedNotice(true);
  };

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.xl,
        borderWidth: 1,
        borderColor: colors.border,
        padding: spacing.xl,
        gap: spacing.md,
      }}
      testID="me-profile-card"
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.lg }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: colors.limeSoft,
            borderWidth: 1,
            borderColor: colors.borderStrong,
            alignItems: 'center',
            justifyContent: 'center',
          }}
          accessibilityLabel={name}
        >
          <Text
            style={{ color: colors.lime, fontSize: 22, fontWeight: '800' }}
            maxFontSizeMultiplier={1.2}
          >
            {initial}
          </Text>
        </View>

        <View style={{ flex: 1, gap: 2 }}>
          <Text
            style={[type.title, { color: colors.text }]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {name}
          </Text>
          <Text
            style={[type.body, { color: colors.textMuted }]}
            numberOfLines={1}
            maxFontSizeMultiplier={1.3}
          >
            {subtitle}
          </Text>
        </View>

        {!editing ? (
          <AnimatedPressable
            onPress={startEdit}
            accessibilityRole="button"
            accessibilityLabel={copy.me.profile.editName}
            style={{
              minHeight: 48,
              paddingHorizontal: spacing.lg,
              borderRadius: radius.pill,
              backgroundColor: colors.surfaceAlt,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              style={[type.label, { color: colors.text }]}
              maxFontSizeMultiplier={1.3}
            >
              {copy.me.profile.editName}
            </Text>
          </AnimatedPressable>
        ) : null}
      </View>

      {!editing ? (
        <View
          style={{
            backgroundColor: colors.surfaceAlt,
            borderRadius: radius.lg,
            padding: spacing.md,
            gap: 4,
          }}
        >
          <Text style={[type.micro, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
            {copy.me.profile.bioLabel}
          </Text>
          <Text
            style={[
              type.body,
              { color: trimmedBio ? colors.text : colors.textMuted },
            ]}
            maxFontSizeMultiplier={1.3}
          >
            {trimmedBio || copy.me.profile.bioEmpty}
          </Text>
        </View>
      ) : null}

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: spacing.md,
        }}
      >
        <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
          {copy.me.ageLabel}
        </Text>
        <Text style={[type.heading, { color: colors.text }]} maxFontSizeMultiplier={1.3} testID="me-age">
          {age == null ? copy.me.ageUnknown : copy.me.years(age)}
        </Text>
      </View>

      {savedNotice && !editing ? (        <Text
          style={[type.label, { color: colors.lime }]}
          accessibilityLiveRegion="polite"
          maxFontSizeMultiplier={1.3}
        >
          {copy.me.profile.savedFeedback}
        </Text>
      ) : null}

      {editing ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
          <TextInput
            value={draftName}
            onChangeText={value => setDraftName(normalizeName(value))}
            placeholder={copy.me.profile.namePlaceholder}
            placeholderTextColor={colors.textFaint}
            maxLength={NAME_MAX}
            autoFocus
            returnKeyType="next"
            accessibilityLabel={copy.me.profile.namePlaceholder}
            style={[
              type.heading,
              {
                minHeight: 48,
                color: colors.text,
                backgroundColor: colors.surfaceAlt,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: colors.borderStrong,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.sm,
              },
            ]}
          />
          {!isValidName(draftName) ? (
            <Text style={[type.label, { color: colors.coral }]} maxFontSizeMultiplier={1.3}>
              {copy.me.profile.nameHint}
            </Text>
          ) : null}

          <View style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
                {copy.me.profile.bioLabel}
              </Text>
              <Text style={[type.label, { color: colors.textFaint }]} maxFontSizeMultiplier={1.3}>
                {`${draftBio.length}/${BIO_MAX}`}
              </Text>
            </View>
            <TextInput
              value={draftBio}
              onChangeText={value => setDraftBio(normalizeBio(value))}
              placeholder={copy.me.profile.bioPlaceholder}
              placeholderTextColor={colors.textFaint}
              maxLength={BIO_MAX}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              accessibilityLabel={copy.me.profile.bioPlaceholder}
              style={[
                type.body,
                {
                  minHeight: 80,
                  color: colors.text,
                  backgroundColor: colors.surfaceAlt,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: colors.borderStrong,
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.md,
                },
              ]}
            />
          </View>

          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
            <AnimatedPressable
              onPress={cancelEdit}
              accessibilityRole="button"
              accessibilityLabel={copy.me.profile.cancelEdit}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radius.pill,
                backgroundColor: colors.surfaceAlt,
                borderWidth: 1,
                borderColor: colors.border,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[type.label, { color: colors.textMuted }]} maxFontSizeMultiplier={1.3}>
                {copy.me.profile.cancelEdit}
              </Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={submitEdit}
              disabled={!canSave}
              accessibilityRole="button"
              accessibilityLabel={copy.me.profile.saveName}
              style={{
                flex: 1,
                minHeight: 48,
                borderRadius: radius.pill,
                backgroundColor: colors.lime,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[type.label, { color: colors.onAccent }]} maxFontSizeMultiplier={1.3}>
                {copy.me.profile.saveName}
              </Text>
            </AnimatedPressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}
