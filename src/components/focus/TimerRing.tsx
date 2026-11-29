import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { cardShadow, colors } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  /** 0..1 — how much of the session is DONE */
  progress: number;
  size?: number;
  children?: ReactNode;
};

/**
 * Big circular timer with an orange 🍊 riding along the ring.
 * The value only changes once per second, but we tween between seconds on the
 * UI thread (withTiming 1000ms, linear) so the ring moves continuously and smoothly.
 */
export function TimerRing({ progress, size = 250, children }: Props) {
  const stroke = 16;
  const r = (size - stroke) / 2 - 6;
  const c = 2 * Math.PI * r;
  const center = size / 2;

  const p = useSharedValue(progress);
  useEffect(() => {
    p.value = withTiming(progress, { duration: 1000, easing: Easing.linear });
  }, [p, progress]);

  const arcProps = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - p.value) }));

  // The orange marker: rotate a full-size layer so the dot sits at the arc's head
  const markerStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${p.value * 360}deg` }] }));

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <View style={[styles.disc, { width: size - 36, height: size - 36, borderRadius: size }]} />
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={center} cy={center} r={r} stroke={colors.sandDeep} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={center}
          cy={center}
          r={r}
          stroke={colors.orange}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          animatedProps={arcProps}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </Svg>
      <Animated.View style={[StyleSheet.absoluteFill, markerStyle]} pointerEvents="none">
        <View style={[styles.marker, { top: center - r - 15, left: center - 15 }]}>
          <AppText style={{ fontSize: 16, lineHeight: 20 }}>🍊</AppText>
        </View>
      </Animated.View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  disc: { position: 'absolute', backgroundColor: colors.cream, ...cardShadow },
  marker: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
});
