import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ComponentProps, ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { colors, radius } from '@/theme';
import { AppText } from './AppText';

type Variant = 'orange' | 'teal' | 'brown' | 'cream' | 'green';

/** face colour, darker "lip" colour underneath, text colour */
const VARIANTS: Record<Variant, { face: string; lip: string; text: string }> = {
  orange: { face: colors.orange, lip: colors.orangeDark, text: colors.white },
  teal: { face: colors.teal, lip: '#45ADA7', text: colors.white },
  brown: { face: colors.brownDark, lip: colors.brownDeep, text: colors.white },
  cream: { face: colors.creamMid, lip: colors.sandDeep, text: colors.text },
  green: { face: colors.green, lip: colors.greenDark, text: colors.white },
};

const LIP = 4; // height of the 3D bottom edge (Duolingo-style)

type Props = {
  label?: string;
  icon?: ComponentProps<typeof MaterialCommunityIcons>['name'];
  /** Extra content shown after the label, e.g. a "+25 XP" badge. */
  trailing?: ReactNode;
  onPress?: () => void;
  variant?: Variant;
  height?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/**
 * Chunky pill button that physically "presses down" when tapped.
 * The press animation runs on the UI thread (Reanimated), so it stays smooth
 * even if JavaScript is busy.
 */
export function PushButton({
  label,
  icon,
  trailing,
  onPress,
  variant = 'orange',
  height = 56,
  disabled,
  style,
  children,
}: Props) {
  const v = VARIANTS[variant];
  const pressed = useSharedValue(0);

  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * LIP }],
  }));

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => {
        pressed.value = withTiming(1, { duration: 70 });
      }}
      onPressOut={() => {
        pressed.value = withSpring(0, { damping: 12, stiffness: 300 });
      }}
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.();
      }}
      style={[{ height: height + LIP, opacity: disabled ? 0.5 : 1 }, style]}
    >
      {/* the darker lip sits underneath */}
      <View style={[styles.layer, { top: LIP, height, backgroundColor: v.lip }]} />
      {/* the face moves down onto the lip when pressed */}
      <Animated.View style={[styles.layer, styles.face, { height, backgroundColor: v.face }, faceStyle]}>
        {children ?? (
          <>
            {icon && <MaterialCommunityIcons name={icon} size={20} color={v.text} />}
            {label && (
              <AppText variant="headlineSm" color={v.text}>
                {label}
              </AppText>
            )}
            {trailing}
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, right: 0, top: 0, borderRadius: radius.full },
  face: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 20 },
});
