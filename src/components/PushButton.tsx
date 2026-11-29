import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { colors, radius } from '@/theme';
import { AppText } from './AppText';

type Variant = 'orange' | 'teal' | 'brown' | 'cream';
const VARIANTS: Record<Variant, { face: string; lip: string; text: string }> = {
  orange: { face: colors.orange, lip: colors.orangeLip, text: colors.onOrange }, // dark brown on orange = 5:1 (white was 2.6:1)
  teal: { face: colors.tealDark, lip: '#0A5F5A', text: colors.white },
  brown: { face: colors.brownDark, lip: colors.brownDeep, text: colors.white },
  cream: { face: colors.creamMid, lip: colors.sandDeep, text: colors.text },
};

const LIP = 4;

type Props = {
  label: string;
  icon?: ComponentProps<typeof MaterialCommunityIcons>['name'];
  trailing?: ReactNode;
  onPress?: () => void;
  variant?: Variant;
  height?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Chunky pill button that presses down onto its lip (UI-thread animation, always smooth). */
export function PushButton({ label, icon, trailing, onPress, variant = 'orange', height = 56, disabled, style }: Props) {
  const v = VARIANTS[variant];
  const pressed = useSharedValue(0);
  const faceStyle = useAnimatedStyle(() => ({ transform: [{ translateY: pressed.value * LIP }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 70 });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { damping: 14, stiffness: 220 });
      }}
      onPress={onPress}
      style={[{ height: height + LIP, opacity: disabled ? 0.45 : 1 }, style]}
    >
      <View style={[styles.layer, { top: LIP, height, backgroundColor: v.lip }]} />
      <Animated.View style={[styles.layer, styles.face, { height, backgroundColor: v.face }, faceStyle]}>
        {icon && <MaterialCommunityIcons name={icon} size={20} color={v.text} />}
        <AppText variant="headline" color={v.text} numberOfLines={1}>
          {label}
        </AppText>
        {trailing}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, right: 0, top: 0, borderRadius: radius.full },
  face: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 20 },
});
