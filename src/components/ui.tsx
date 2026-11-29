/**
 * Small, reusable building blocks. Each one is tiny, so they live together in one file.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { cardShadow, colors, radius, space } from '@/theme';
import { AppText } from './AppText';

export type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

// ───────────────────────── Card ─────────────────────────

/** Cream rounded surface with the soft warm shadow. */
export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// ───────────────────────── Pill / Chip ─────────────────────────

/** Small rounded label, e.g. "Daily", "🔥 12", "+10 🍊". */
export function Pill({
  label,
  bg = colors.creamMid,
  color = colors.text,
  style,
}: {
  label: string;
  bg?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }, style]}>
      <AppText variant="labelSm" color={color}>
        {label}
      </AppText>
    </View>
  );
}

/** Selectable filter chip (brown when active). */
export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        active
          ? { backgroundColor: colors.brown, borderBottomColor: colors.brownDark }
          : { backgroundColor: colors.sand, borderBottomColor: colors.sandDeep },
      ]}
    >
      <AppText variant="labelMd" color={active ? colors.cream : colors.text}>
        {label}
      </AppText>
    </Pressable>
  );
}

/** Two or three options in a rounded track (Timer / Stopwatch, This Week / Month…). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string; icon?: IconName }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.segmentTrack}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => onChange(o.value)}
            style={[styles.segment, active && styles.segmentActive]}
          >
            {o.icon && <MaterialCommunityIcons name={o.icon} size={16} color={active ? colors.white : colors.text} />}
            <AppText variant="labelLg" color={active ? colors.white : colors.text}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

// ───────────────────────── Progress ─────────────────────────

/** Pill-shaped progress bar. `value` is 0..1. Animates smoothly when it changes. */
export function ProgressBar({
  value,
  color = colors.green,
  height = 12,
  track = colors.sandDeep,
}: {
  value: number;
  color?: string;
  height?: number;
  track?: string;
}) {
  const clamped = Math.min(1, Math.max(0, value));
  const fillStyle = useAnimatedStyle(() => ({
    width: withTiming(`${clamped * 100}%`, { duration: 400 }),
  }));
  return (
    <View style={{ height, borderRadius: height, backgroundColor: track, overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', borderRadius: height, backgroundColor: color }, fillStyle]} />
    </View>
  );
}

/** Circular progress (SVG). `value` is 0..1. */
export function ProgressRing({
  value,
  size = 56,
  stroke = 6,
  color = colors.teal,
  track = colors.sandDeep,
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  color?: string;
  track?: string;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const circumference = 2 * Math.PI * r;
  const clamped = Math.min(1, Math.max(0, value));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clamped)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

// ───────────────────────── Misc ─────────────────────────

/** Round tinted circle with an emoji or icon inside (habit icons, stat icons). */
export function IconBubble({
  emoji,
  icon,
  bg = colors.creamMid,
  size = 44,
  iconColor = colors.brown,
}: {
  emoji?: string;
  icon?: IconName;
  bg?: string;
  size?: number;
  iconColor?: string;
}) {
  return (
    <View style={[styles.bubble, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}>
      {emoji ? (
        <AppText style={{ fontSize: size * 0.48, lineHeight: size * 0.62 }}>{emoji}</AppText>
      ) : icon ? (
        <MaterialCommunityIcons name={icon} size={size * 0.5} color={iconColor} />
      ) : null}
    </View>
  );
}

/** Small uppercase heading above a section, e.g. "QUICK INSPIRATION". */
export function SectionLabel({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.sectionLabel}>
      <AppText variant="labelMd" color={colors.brownDark} style={{ textTransform: 'uppercase' }}>
        {children}
      </AppText>
      {right}
    </View>
  );
}

/** Round icon-only button (close, more, sound…). */
export function IconButton({
  icon,
  onPress,
  bg = colors.cream,
  color = colors.text,
  size = 40,
}: {
  icon: IconName;
  onPress?: () => void;
  bg?: string;
  color?: string;
  size?: number;
}) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      style={[styles.bubble, cardShadow, { width: size, height: size, borderRadius: size / 2, backgroundColor: bg }]}
    >
      <MaterialCommunityIcons name={icon} size={size * 0.5} color={color} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.cream,
    borderRadius: radius.lg,
    padding: space.lg,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.8)',
    ...cardShadow,
  },
  pill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full, alignSelf: 'flex-start' },
  chip: { height: 34, paddingHorizontal: 14, borderRadius: radius.full, justifyContent: 'center', borderBottomWidth: 2 },
  segmentTrack: { flexDirection: 'row', backgroundColor: colors.creamMid, borderRadius: radius.full, padding: 4 },
  segment: {
    flex: 1,
    height: 44,
    borderRadius: radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  segmentActive: { backgroundColor: colors.orange, borderBottomWidth: 3, borderBottomColor: colors.orangeDark },
  bubble: { alignItems: 'center', justifyContent: 'center' },
  sectionLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.sm,
    marginTop: space.lg,
  },
});
