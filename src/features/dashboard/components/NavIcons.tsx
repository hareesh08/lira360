import React from 'react';
import { StyleSheet, View } from 'react-native';

export type NavIconProps = {
  color: string;
  active: boolean;
  size?: number;
};

/** Geometric Home icon: crisp gable roof + rounded house body. */
function HomeIcon({ color, active, size = 22 }: NavIconProps) {
  const stroke = active ? 2.1 : 1.8;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View
        style={{
          position: 'absolute',
          top: 3,
          width: 11,
          height: 11,
          borderTopWidth: stroke,
          borderLeftWidth: stroke,
          borderColor: color,
          transform: [{ rotate: '45deg' }],
        }}
      />
      <View
        style={{
          position: 'absolute',
          bottom: 2.5,
          width: 13.5,
          height: 10,
          borderLeftWidth: stroke,
          borderRightWidth: stroke,
          borderBottomWidth: stroke,
          borderColor: color,
          borderBottomLeftRadius: 3,
          borderBottomRightRadius: 3,
          alignItems: 'center',
          justifyContent: 'flex-end',
        }}
      >
        <View
          style={{
            width: 4,
            height: 4.5,
            borderTopLeftRadius: 1.5,
            borderTopRightRadius: 1.5,
            borderTopWidth: stroke,
            borderLeftWidth: stroke,
            borderRightWidth: stroke,
            borderColor: color,
            backgroundColor: active ? color : 'transparent',
          }}
        />
      </View>
    </View>
  );
}

/** Geometric Spaces icon: 2x2 rounded workspace grid. */
function SpacesIcon({ color, active, size = 22 }: NavIconProps) {
  const stroke = active ? 2 : 1.75;
  const tileStyle = {
    width: 7,
    height: 7,
    borderRadius: 2.2,
    borderWidth: stroke,
    borderColor: color,
  };
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View style={styles.gridRow}>
        <View style={[tileStyle, active && { backgroundColor: color }]} />
        <View style={tileStyle} />
      </View>
      <View style={[styles.gridRow, { marginTop: 3 }]}>
        <View style={tileStyle} />
        <View style={tileStyle} />
      </View>
    </View>
  );
}

/** Geometric Goals icon: concentric target rings with center dot. */
function GoalsIcon({ color, active, size = 22 }: NavIconProps) {
  const stroke = active ? 2 : 1.75;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View
        style={{
          width: 18,
          height: 18,
          borderRadius: 9,
          borderWidth: stroke,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 10,
            height: 10,
            borderRadius: 5,
            borderWidth: stroke,
            borderColor: color,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: 3.5,
              height: 3.5,
              borderRadius: 2,
              backgroundColor: color,
            }}
          />
        </View>
      </View>
    </View>
  );
}

/** Geometric Me icon: circular head + rounded shoulders arch. */
function MeIcon({ color, active, size = 22 }: NavIconProps) {
  const stroke = active ? 2 : 1.75;
  return (
    <View style={[styles.box, { width: size, height: size }]}>
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 3.5,
          borderWidth: stroke,
          borderColor: color,
          backgroundColor: active ? color : 'transparent',
          marginBottom: 2,
        }}
      />
      <View
        style={{
          width: 14,
          height: 7.5,
          borderTopLeftRadius: 7,
          borderTopRightRadius: 7,
          borderBottomLeftRadius: 2.5,
          borderBottomRightRadius: 2.5,
          borderWidth: stroke,
          borderColor: color,
        }}
      />
    </View>
  );
}

const ICON_BY_TAB: ReadonlyArray<React.ComponentType<NavIconProps>> = [
  HomeIcon,
  SpacesIcon,
  GoalsIcon,
  MeIcon,
];

/** Renders the vector-style geometric icon for a bottom tab index. */
export function TabIcon({
  index,
  color,
  active,
  size,
}: NavIconProps & { index: number }) {
  const Icon = ICON_BY_TAB[index] ?? HomeIcon;
  return <Icon color={color} active={active} size={size} />;
}

const styles = StyleSheet.create({
  box: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  gridRow: {
    flexDirection: 'row',
    gap: 3,
  },
});
