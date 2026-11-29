/**
 * Small reusable building blocks.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { colors, radius, space } from '@/theme';
import { AppText } from './AppText';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

/** Rounded cream surface. Use sparingly: one container with rows beats a stack of cards. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

/** Selectable chip (brown when active). */
export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[styles.chip, active ? styles.chipOn : styles.chipOff]}
    >
      {icon && <MaterialCommunityIcons name={icon} size={16} color={active ? colors.white : colors.text} />}
      <AppText variant="label" color={active ? colors.white : colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Pill-shaped progress bar (0..1). Animates with a transform, which is cheap. */
export function ProgressBar({ value, color = colors.green, height = 10, track = colors.sandDeep }: { value: number; color?: string; height?: number; track?: string }) {
  const v = Math.min(1, Math.max(0, value));
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: withTiming(v, { duration: 500 }) }] }));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', width: '100%', borderRadius: height, backgroundColor: color, transformOrigin: 'left' }, fill]} />
    </View>
  );
}

/** Circular progress (0..1). */
export function ProgressRing({ value, size = 28, stroke = 4, color = colors.tealDark, track = colors.sandDeep, children }: { value: number; size?: number; stroke?: number; color?: string; track?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(1, Math.max(0, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        {v > 0 && (
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={color}
            strokeWidth={stroke}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${c} ${c}`}
            strokeDashoffset={c * (1 - v)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        )}
      </Svg>
      {children}
    </View>
  );
}

/** Round icon button with a 48dp touch target. */
export function IconButton({ icon, onPress, label, bg = colors.cream, color = colors.text, size = 40 }: { icon: IconName; onPress?: () => void; label: string; bg?: string; color?: string; size?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={(48 - size) / 2 + 2}
      style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}
    >
      <MaterialCommunityIcons name={icon} size={size * 0.52} color={color} />
    </Pressable>
  );
}

/** Small section heading in sentence case. */
export function SectionTitle({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.sectionTitle}>
      <AppText variant="label" color={colors.textMuted}>
        {children}
      </AppText>
      {right}
    </View>
  );
}

/** Options in a rounded track (Timer / Stopwatch …). */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <View style={styles.segTrack}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)} style={[styles.seg, on && styles.segOn]}>
            <AppText variant="label" color={on ? colors.text : colors.textMuted}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: colors.border },
  chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', gap: 6 },
  chipOn: { backgroundColor: colors.brownDark },
  chipOff: { backgroundColor: colors.creamMid, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.lg, marginBottom: space.sm },
  segTrack: { flexDirection: 'row', backgroundColor: colors.creamMid, borderRadius: radius.full, padding: 4 },
  seg: { flex: 1, height: 40, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center' },
  segOn: { backgroundColor: colors.surface },
});
