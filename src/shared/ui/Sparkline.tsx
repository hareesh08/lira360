import React, { useMemo } from 'react';
import { View } from 'react-native';

type Props = {
  values: readonly number[];
  width: number;
  height: number;
  color: string;
  thickness?: number;
};

type Segment = {
  left: number;
  top: number;
  length: number;
  angle: string;
};

/**
 * Dependency-free line chart: thin rotated views placed between normalized points.
 * Used for the heart-rate trace so no SVG/native module is required.
 */
export function Sparkline({ values, width, height, color, thickness = 1.6 }: Props) {
  const segments = useMemo<Segment[]>(() => {
    if (values.length < 2) {
      return [];
    }
    const min = Math.min(...values);
    const max = Math.max(...values);
    const span = max - min || 1;
    const xAt = (index: number) => (index / (values.length - 1)) * width;
    const yAt = (index: number) => height - ((values[index] - min) / span) * height;

    return values.slice(0, -1).map((_, index) => {
      const x1 = xAt(index);
      const x2 = xAt(index + 1);
      const y1 = yAt(index);
      const y2 = yAt(index + 1);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const length = Math.hypot(dx, dy);

      return {
        left: (x1 + x2) / 2 - length / 2,
        top: (y1 + y2) / 2 - thickness / 2,
        length,
        angle: `${Math.atan2(dy, dx)}rad`,
      };
    });
  }, [height, thickness, values, width]);

  return (
    <View style={{ width, height }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {segments.map((segment, index) => (
        <View
          key={index}
          style={{
            position: 'absolute',
            left: segment.left,
            top: segment.top,
            width: segment.length,
            height: thickness,
            borderRadius: thickness,
            backgroundColor: color,
            transform: [{ rotate: segment.angle }],
          }}
        />
      ))}
    </View>
  );
}
