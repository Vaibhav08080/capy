/**
 * Little floating bits around Mochi: hearts (pet), sparkles (happy), Zs (sleep).
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path, Text as SvgText } from 'react-native-svg';

export type ParticleKind = 'heart' | 'sparkle' | 'z';

const SPOTS: Record<ParticleKind, { x: number; delay: number; scale: number }[]> = {
  heart: [
    { x: 0.5, delay: 0, scale: 1 },
    { x: 0.3, delay: 140, scale: 0.7 },
    { x: 0.7, delay: 260, scale: 0.8 },
  ],
  sparkle: [
    { x: 0.15, delay: 0, scale: 0.9 },
    { x: 0.85, delay: 80, scale: 1 },
    { x: 0.3, delay: 180, scale: 0.6 },
    { x: 0.72, delay: 240, scale: 0.7 },
  ],
  z: [
    { x: 0.72, delay: 0, scale: 0.8 },
    { x: 0.8, delay: 900, scale: 1 },
    { x: 0.88, delay: 1800, scale: 1.2 },
  ],
};

export function Particles({ kind, size, loop = false }: { kind: ParticleKind; size: number; loop?: boolean }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {SPOTS[kind].map((s, i) => (
        <Bit key={i} kind={kind} size={size} x={s.x} delay={s.delay} scale={s.scale} loop={loop} />
      ))}
    </View>
  );
}

function Bit({ kind, size, x, delay, scale, loop }: { kind: ParticleKind; size: number; x: number; delay: number; scale: number; loop: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    const duration = kind === 'z' ? 2700 : 900;
    const anim = withTiming(1, { duration, easing: Easing.out(Easing.quad) });
    t.value = withDelay(delay, loop ? withRepeat(anim, -1, false) : anim);
  }, [t, delay, loop, kind]);

  const bit = size * 0.16 * scale;
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.15 ? t.value / 0.15 : 1 - (t.value - 0.15) / 0.85,
    transform: [
      { translateY: -t.value * size * (kind === 'z' ? 0.35 : 0.3) },
      { translateX: kind === 'z' ? Math.sin(t.value * 6) * 4 : 0 },
      { scale: 0.6 + t.value * 0.5 },
    ],
  }));

  return (
    <Animated.View style={[{ position: 'absolute', left: size * x - bit / 2, top: size * (kind === 'z' ? 0.12 : 0.18) }, style]}>
      <Svg width={bit} height={bit} viewBox="0 0 24 24">
        {kind === 'heart' && (
          <Path d="M12 21 C5 15 2 11.5 2 8 C2 5 4.5 3 7 3 C9 3 11 4.5 12 6 C13 4.5 15 3 17 3 C19.5 3 22 5 22 8 C22 11.5 19 15 12 21 Z" fill="#FF7A8A" stroke="#5E3D22" strokeWidth={1.6} />
        )}
        {kind === 'sparkle' && <Path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FFD36B" stroke="#C98A1E" strokeWidth={1} />}
        {kind === 'z' && (
          <SvgText x={4} y={20} fontSize={20} fontWeight="900" fill="#7C5331">
            z
          </SvgText>
        )}
      </Svg>
    </Animated.View>
  );
}
