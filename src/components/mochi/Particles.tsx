/**
 * Little floating bits around Mochi: hearts, sparkles, Zzz, bubbles, music notes.
 * Slow and soft on purpose — they drift, they don't shoot.
 */
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path, Text as SvgText } from 'react-native-svg';

export type ParticleKind = 'heart' | 'sparkle' | 'z' | 'bubble' | 'note';

type Spot = { x: number; delay: number; scale: number };

const SPOTS: Record<ParticleKind, Spot[]> = {
  heart: [
    { x: 0.5, delay: 0, scale: 1 },
    { x: 0.32, delay: 180, scale: 0.7 },
    { x: 0.68, delay: 340, scale: 0.8 },
  ],
  sparkle: [
    { x: 0.16, delay: 0, scale: 0.8 },
    { x: 0.84, delay: 120, scale: 0.9 },
    { x: 0.3, delay: 260, scale: 0.55 },
    { x: 0.72, delay: 360, scale: 0.6 },
  ],
  z: [
    { x: 0.72, delay: 0, scale: 0.8 },
    { x: 0.8, delay: 1100, scale: 1 },
    { x: 0.88, delay: 2200, scale: 1.2 },
  ],
  bubble: [
    { x: 0.42, delay: 0, scale: 0.6 },
    { x: 0.55, delay: 220, scale: 0.9 },
    { x: 0.47, delay: 480, scale: 0.5 },
    { x: 0.6, delay: 700, scale: 0.7 },
    { x: 0.5, delay: 950, scale: 0.55 },
  ],
  note: [
    { x: 0.74, delay: 0, scale: 0.8 },
    { x: 0.84, delay: 600, scale: 1 },
    { x: 0.7, delay: 1200, scale: 0.7 },
  ],
};

const DURATION: Record<ParticleKind, number> = { heart: 1400, sparkle: 1200, z: 3200, bubble: 1600, note: 2000 };

export function Particles({ kind, size, loop = false }: { kind: ParticleKind; size: number; loop?: boolean }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {SPOTS[kind].map((s, i) => (
        <Bit key={i} kind={kind} size={size} spot={s} loop={loop} />
      ))}
    </View>
  );
}

function Bit({ kind, size, spot, loop }: { kind: ParticleKind; size: number; spot: Spot; loop: boolean }) {
  const t = useSharedValue(0);
  useEffect(() => {
    const anim = withTiming(1, { duration: DURATION[kind], easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    t.value = withDelay(spot.delay, loop ? withRepeat(anim, -1, false) : anim);
  }, [t, spot.delay, loop, kind]);

  const bit = size * 0.15 * spot.scale;
  const rise = kind === 'bubble' ? 0.45 : kind === 'z' ? 0.35 : 0.28;
  const style = useAnimatedStyle(() => ({
    opacity: t.value < 0.2 ? t.value / 0.2 : 1 - (t.value - 0.2) / 0.8,
    transform: [
      { translateY: -t.value * size * rise },
      { translateX: kind === 'z' || kind === 'note' || kind === 'bubble' ? Math.sin(t.value * 5) * 5 : 0 },
      { scale: 0.7 + t.value * 0.4 },
    ],
  }));

  const top = kind === 'bubble' ? 0.5 : kind === 'z' || kind === 'note' ? 0.14 : 0.2;
  return (
    <Animated.View style={[{ position: 'absolute', left: size * spot.x - bit / 2, top: size * top }, style]}>
      <Svg width={bit} height={bit} viewBox="0 0 24 24">
        {kind === 'heart' && (
          <Path d="M12 21 C5 15 2 11.5 2 8 C2 5 4.5 3 7 3 C9 3 11 4.5 12 6 C13 4.5 15 3 17 3 C19.5 3 22 5 22 8 C22 11.5 19 15 12 21 Z" fill="#FF8C9B" stroke="#5E3D22" strokeWidth={1.6} />
        )}
        {kind === 'sparkle' && <Path d="M12 1 L14.5 9.5 L23 12 L14.5 14.5 L12 23 L9.5 14.5 L1 12 L9.5 9.5 Z" fill="#FFD978" stroke="#C98A1E" strokeWidth={1} />}
        {kind === 'z' && (
          <SvgText x={4} y={20} fontSize={20} fontWeight="900" fill="#7C5331">
            z
          </SvgText>
        )}
        {kind === 'bubble' && (
          <>
            <Circle cx={12} cy={12} r={9} fill="#E8FBF9" fillOpacity={0.6} stroke="#7FCFC8" strokeWidth={1.8} />
            <Circle cx={9} cy={9} r={2.4} fill="#FFFFFF" />
          </>
        )}
        {kind === 'note' && <Path d="M9 18 a3 3 0 1 1 -2 -2.8 V4 L19 2 V15 a3 3 0 1 1 -2 -2.8 V6 L9 7.6 Z" fill="#7C5331" />}
      </Svg>
    </Animated.View>
  );
}
