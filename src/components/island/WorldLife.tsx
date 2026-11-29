/**
 * Life around the island: things that happen on their own.
 *   sky       stars + moon at night, a warm sunset glow in the evening
 *   creatures a gull crossing the sky, a crab pottering on the sand, fish jumping,
 *             soft cloud shadows drifting over, fireflies at night
 *   events    Yuzu Day yuzu in the spring, Diwali lamps, Holi colours, monsoon rain,
 *             New Year fireworks, anniversary banner
 * Coordinates are in the island's 360x400 viewBox; `k` scales them to the screen.
 * Everything runs on the UI thread and respects "Reduce motion".
 */
import { memo, useEffect, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import type { EventDecor } from '@/data/events';

const sine = Easing.inOut(Easing.sin);

function useCycle(duration: number, delay = 0, reverse = false, easing = Easing.linear) {
  const reduce = useReducedMotion();
  const v = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    v.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing }), -1, reverse));
    return () => cancelAnimation(v);
  }, [v, duration, delay, reverse, easing, reduce]);
  return v;
}

// ───────── sky ─────────

const STARS = [
  [30, 30, 1.6], [70, 18, 1.1], [120, 40, 1.4], [170, 14, 1.2], [230, 34, 1.7], [280, 16, 1.1], [330, 44, 1.4],
  [18, 80, 1.1], [100, 70, 1.2], [300, 84, 1.2], [340, 110, 1.6], [12, 150, 1.3], [250, 64, 1], [200, 58, 1.1],
  [40, 360, 1.2], [320, 370, 1.4], [150, 385, 1], [350, 250, 1.1], [8, 300, 1.2],
];

export const NightSky = memo(function NightSky({ width, height, k }: { width: number; height: number; k: number }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={width} height={height} viewBox="0 0 360 400" style={StyleSheet.absoluteFill}>
        {/* moon + its reflection */}
        <Circle cx={36} cy={112} r={22} fill="#FFF4CF" opacity={0.25} />
        <Circle cx={36} cy={112} r={14} fill="#FFF4CF" />
        <Circle cx={41} cy={108} r={12} fill="#2B3560" opacity={0.35} />
      </Svg>
      {STARS.map(([x, y, r], i) => (
        <Star key={i} left={x * k} top={y * k} r={r * k * 1.6} delay={(i * 377) % 2600} />
      ))}
    </View>
  );
});

function Star({ left, top, r, delay }: { left: number; top: number; r: number; delay: number }) {
  const t = useCycle(2600, delay, true, sine);
  const style = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ scale: 0.8 + t.value * 0.3 }] }));
  return <Animated.View style={[{ position: 'absolute', left: left - r, top: top - r, width: r * 2, height: r * 2, borderRadius: r, backgroundColor: '#FFF7D6' }, style]} />;
}

export const EveningGlow = memo(function EveningGlow({ width, height }: { width: number; height: number }) {
  return (
    <Svg pointerEvents="none" width={width} height={height} viewBox="0 0 360 400" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="dusk" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FF9F6B" stopOpacity={0.45} />
          <Stop offset="0.45" stopColor="#FFB98A" stopOpacity={0.15} />
          <Stop offset="1" stopColor="#7A5CA8" stopOpacity={0.18} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={360} height={400} fill="url(#dusk)" />
      <Circle cx={60} cy={60} r={20} fill="#FFD28A" opacity={0.7} />
    </Svg>
  );
});

export const NightTint = memo(function NightTint({ width, height }: { width: number; height: number }) {
  return (
    <Svg pointerEvents="none" width={width} height={height} viewBox="0 0 360 400" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="night" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1C2448" stopOpacity={0.55} />
          <Stop offset="1" stopColor="#1C2448" stopOpacity={0.3} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={360} height={400} fill="url(#night)" />
    </Svg>
  );
});

export const Fireflies = memo(function Fireflies({ k }: { k: number }) {
  const spots = [
    [80, 160], [270, 150], [120, 270], [250, 280], [200, 120], [60, 240], [300, 220],
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.map(([x, y], i) => (
        <Firefly key={i} left={x * k} top={y * k} k={k} delay={i * 640} />
      ))}
    </View>
  );
});

function Firefly({ left, top, k, delay }: { left: number; top: number; k: number; delay: number }) {
  const t = useCycle(4200 + delay, delay, true, sine);
  const glow = useCycle(1400, delay, true, sine);
  const style = useAnimatedStyle(() => ({
    opacity: 0.2 + glow.value * 0.8,
    transform: [{ translateX: Math.sin(t.value * Math.PI * 2) * 12 * k }, { translateY: -t.value * 16 * k }],
  }));
  return <Animated.View style={[{ position: 'absolute', left, top, width: 5 * k, height: 5 * k, borderRadius: 4 * k, backgroundColor: '#F9F3A0', shadowColor: '#F9F3A0', shadowOpacity: 1, shadowRadius: 6 }, style]} />;
}

// ───────── creatures ─────────

/** A gull glides across the sky every ~25 seconds. */
export const Gull = memo(function Gull({ width, k }: { width: number; k: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  const flap = useCycle(380, 0, true, sine);
  useEffect(() => {
    if (reduce) return;
    t.value = withRepeat(withSequence(withDelay(6000, withTiming(1, { duration: 9000, easing: Easing.linear })), withTiming(0, { duration: 0 }), withDelay(12000, withTiming(0, { duration: 0 }))), -1, false);
    return () => cancelAnimation(t);
  }, [t, reduce]);
  const style = useAnimatedStyle(() => ({
    opacity: t.value > 0 && t.value < 1 ? 1 : 0,
    transform: [{ translateX: -40 * k + t.value * (width + 80 * k) }, { translateY: Math.sin(t.value * 6) * 8 * k }],
  }));
  const wing = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.4 + flap.value * 0.8 }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 70 * k }, style]}>
      <Animated.View style={wing}>
        <Svg width={26 * k} height={12 * k} viewBox="0 0 26 12">
          <Path d="M1 8 C6 2 10 2 13 8 C16 2 20 2 25 8" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
});

/** A crab that scuttles sideways along the shore, stops, looks around, scuttles back. */
export const Crab = memo(function Crab({ left, top, k }: { left: number; top: number; k: number }) {
  const reduce = useReducedMotion();
  const x = useSharedValue(0);
  const step = useCycle(180, 0, true);
  useEffect(() => {
    if (reduce) return;
    x.value = withRepeat(
      withSequence(withTiming(1, { duration: 2600, easing: sine }), withDelay(2400, withTiming(0, { duration: 2600, easing: sine })), withDelay(4000, withTiming(0, { duration: 0 }))),
      -1,
      false,
    );
    return () => cancelAnimation(x);
  }, [x, reduce]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * 46 * k }, { translateY: -step.value * 1.2 * k }] }));
  const s = 18 * k;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: left - s / 2, top: top - s }, style]}>
      <Svg width={s} height={s} viewBox="0 0 20 20">
        <Path d="M3 12 L1 9 M17 12 L19 9 M5 15 L3 18 M15 15 L17 18" stroke="#5E3D22" strokeWidth={1.4} strokeLinecap="round" />
        <Ellipse cx={10} cy={13} rx={6} ry={4} fill="#E8584A" stroke="#5E3D22" strokeWidth={1.3} />
        <Circle cx={2} cy={8} r={2} fill="#E8584A" stroke="#5E3D22" strokeWidth={1.1} />
        <Circle cx={18} cy={8} r={2} fill="#E8584A" stroke="#5E3D22" strokeWidth={1.1} />
        <Circle cx={8} cy={9} r={1} fill="#2A1E17" />
        <Circle cx={12} cy={9} r={1} fill="#2A1E17" />
      </Svg>
    </Animated.View>
  );
});

/** Now and then a fish arcs out of the sea. */
export const Fish = memo(function Fish({ left, top, k, delay }: { left: number; top: number; k: number; delay: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.value = withDelay(delay, withRepeat(withSequence(withTiming(1, { duration: 1100, easing: Easing.linear }), withDelay(14000, withTiming(0, { duration: 0 }))), -1, false));
    return () => cancelAnimation(t);
  }, [t, delay, reduce]);
  const style = useAnimatedStyle(() => {
    const p = t.value;
    return {
      opacity: p > 0.02 && p < 0.98 ? 1 : 0,
      transform: [{ translateX: p * 30 * k }, { translateY: -Math.sin(p * Math.PI) * 26 * k }, { rotate: `${-50 + p * 100}deg` }],
    };
  });
  const s = 16 * k;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top }, style]}>
      <Svg width={s} height={s * 0.6} viewBox="0 0 20 12">
        <Path d="M2 6 C6 0 13 0 16 6 C13 12 6 12 2 6 Z" fill="#FF9F43" stroke="#5E3D22" strokeWidth={1.2} />
        <Path d="M16 6 L20 2 L20 10 Z" fill="#FF9F43" stroke="#5E3D22" strokeWidth={1.2} />
        <Circle cx={6} cy={5} r={1} fill="#2A1E17" />
      </Svg>
    </Animated.View>
  );
});

/** Soft cloud shadows drift slowly across the island. */
export const CloudShadows = memo(function CloudShadows({ width, k }: { width: number; k: number }) {
  const t = useCycle(60000, 0, false);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: -width * 0.6 + t.value * width * 1.8 }] }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={width} height={width * 1.11} viewBox="0 0 360 400">
        <Ellipse cx={120} cy={200} rx={70} ry={26} fill="#2C4A55" opacity={0.07} />
        <Ellipse cx={170} cy={196} rx={46} ry={18} fill="#2C4A55" opacity={0.05} />
      </Svg>
    </Animated.View>
  );
});

// ───────── events ─────────

/** Yuzu floating in the spring, gently bobbing. */
export const YuzuBath = memo(function YuzuBath({ cx, cy, k }: { cx: number; cy: number; k: number }) {
  const spots = [
    [-46, -2], [44, 4], [-30, 10], [28, 12], [54, -6], [-56, 8], [8, 14],
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.map(([dx, dy], i) => (
        <Bobbing key={i} left={(cx + dx) * k} top={(cy + dy) * k} k={k} delay={i * 300} />
      ))}
    </View>
  );
});

function Bobbing({ left, top, k, delay }: { left: number; top: number; k: number; delay: number }) {
  const t = useCycle(2000, delay, true, sine);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: t.value * 2 * k }, { rotate: `${(t.value - 0.5) * 16}deg` }] }));
  const s = 13 * k;
  return (
    <Animated.View style={[{ position: 'absolute', left: left - s / 2, top: top - s / 2 }, style]}>
      <Svg width={s} height={s} viewBox="0 0 14 14">
        <Circle cx={7} cy={8} r={5.5} fill="#FFD23F" stroke="#5E3D22" strokeWidth={1.2} />
        <Path d="M7 2.5 C8 1 10 1 11 2 C9.5 3 8.5 3 7 2.5" fill="#6DBE6A" />
      </Svg>
    </Animated.View>
  );
}

/** Diwali diyas around the island; their flames flicker. */
export const Diyas = memo(function Diyas({ k, scale }: { k: number; scale: number }) {
  const spots = [
    [70, 214], [96, 268], [140, 304], [220, 304], [264, 268], [290, 214], [110, 150], [250, 150],
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.map(([x, y], i) => (
        <Diya key={i} left={(180 + (x - 180) * scale) * k} top={(216 + (y - 216) * scale) * k} k={k} delay={i * 170} />
      ))}
    </View>
  );
});

function Diya({ left, top, k, delay }: { left: number; top: number; k: number; delay: number }) {
  const t = useCycle(700, delay, true, sine);
  const flame = useAnimatedStyle(() => ({ transform: [{ scaleY: 0.85 + t.value * 0.3 }, { rotate: `${(t.value - 0.5) * 10}deg` }] }));
  const glow = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.25 }));
  const s = 16 * k;
  return (
    <View style={{ position: 'absolute', left: left - s / 2, top: top - s }}>
      <Animated.View style={[{ position: 'absolute', left: -s * 0.4, top: -s * 0.9, width: s * 1.8, height: s * 1.8, borderRadius: s, backgroundColor: '#FFC56B' }, glow]} />
      <Animated.View style={[{ position: 'absolute', left: s * 0.36, top: -s * 0.28, transformOrigin: 'bottom' }, flame]}>
        <Svg width={s * 0.3} height={s * 0.5} viewBox="0 0 6 10">
          <Path d="M3 0 C5 4 6 7 3 10 C0 7 1 4 3 0 Z" fill="#FFB020" />
        </Svg>
      </Animated.View>
      <Svg width={s} height={s * 0.55} viewBox="0 0 16 9">
        <Path d="M1 2 L15 2 C14 7 11 9 8 9 C5 9 2 7 1 2 Z" fill="#C9563F" stroke="#5E3D22" strokeWidth={1.2} />
      </Svg>
    </View>
  );
}

/** Holi: soft clouds of colour drift up from the island. */
export const HoliColours = memo(function HoliColours({ k }: { k: number }) {
  const puffs = [
    [90, 250, '#F25F9A'], [150, 280, '#FFD23F'], [210, 270, '#4FC3F7'], [270, 240, '#8BD450'], [120, 200, '#B07CF0'], [240, 190, '#FF8A3D'],
  ] as const;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {puffs.map(([x, y, c], i) => (
        <ColourPuff key={i} left={x * k} top={y * k} k={k} color={c} delay={i * 700} />
      ))}
    </View>
  );
});

function ColourPuff({ left, top, k, color, delay }: { left: number; top: number; k: number; color: string; delay: number }) {
  const t = useCycle(4200, delay, false, Easing.out(Easing.quad));
  const style = useAnimatedStyle(() => ({
    opacity: (t.value < 0.2 ? t.value / 0.2 : 1 - (t.value - 0.2) / 0.8) * 0.8,
    transform: [{ translateY: -t.value * 50 * k }, { scale: 0.4 + t.value * 1.2 }],
  }));
  const s = 34 * k;
  return <Animated.View style={[{ position: 'absolute', left: left - s / 2, top: top - s / 2, width: s, height: s, borderRadius: s, backgroundColor: color }, style]} />;
}

/** Monsoon: gentle rain streaks. */
export const Rain = memo(function Rain({ width, height, k }: { width: number; height: number; k: number }) {
  const drops = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: (i * 53) % 360, delay: (i * 137) % 900 })), []);
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(60,80,100,0.12)' }]}>
      {drops.map((d, i) => (
        <Drop key={i} left={d.x * k} height={height} k={k} delay={d.delay} />
      ))}
    </View>
  );
});

function Drop({ left, height, k, delay }: { left: number; height: number; k: number; delay: number }) {
  const t = useCycle(900, delay, false);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -20 * k + t.value * (height + 40 * k) }, { translateX: -t.value * 14 * k }] }));
  return <Animated.View style={[{ position: 'absolute', left, top: 0, width: 1.6 * k, height: 14 * k, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.7)', transform: [{ rotate: '12deg' }] }, style]} />;
}

/** New Year: fireworks (night) — really oranges thrown very high that burst into sparkles. */
export const Fireworks = memo(function Fireworks({ k }: { k: number }) {
  const bursts = [
    [90, 70, '#FFD23F', 0], [260, 50, '#F25F9A', 900], [180, 30, '#4FC3F7', 1800], [310, 100, '#8BD450', 2600],
  ] as const;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {bursts.map(([x, y, c, d], i) => (
        <Burst key={i} left={x * k} top={y * k} k={k} color={c} delay={d} />
      ))}
    </View>
  );
});

function Burst({ left, top, k, color, delay }: { left: number; top: number; k: number; color: string; delay: number }) {
  const t = useCycle(2400, delay, false, Easing.out(Easing.cubic));
  const style = useAnimatedStyle(() => ({ opacity: t.value < 0.15 ? 0 : 1 - (t.value - 0.15) / 0.85, transform: [{ scale: 0.2 + t.value * 1.1 }] }));
  const s = 60 * k;
  return (
    <Animated.View style={[{ position: 'absolute', left: left - s / 2, top: top - s / 2, width: s, height: s }, style]}>
      <Svg width={s} height={s} viewBox="0 0 60 60">
        <G>
          {Array.from({ length: 10 }, (_, i) => {
            const a = (i / 10) * Math.PI * 2;
            return <Circle key={i} cx={30 + Math.cos(a) * 24} cy={30 + Math.sin(a) * 24} r={2.6} fill={color} />;
          })}
          <Circle cx={30} cy={30} r={3.5} fill="#FF9F43" />
        </G>
      </Svg>
    </Animated.View>
  );
}

/** Anniversary: a little flag banner. */
export const AnniversaryBanner = memo(function AnniversaryBanner({ k }: { k: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 130 * k, top: 96 * k }}>
      <Svg width={100 * k} height={30 * k} viewBox="0 0 100 30">
        <Path d="M4 4 Q50 18 96 4" fill="none" stroke="#7C5331" strokeWidth={1.4} />
        {[10, 22, 34, 46, 58, 70, 82].map((x, i) => (
          <Path key={i} d={`M${x} ${6 + Math.sin((x / 100) * Math.PI) * 8} l6 0 l-3 9 z`} fill={['#FF8C9B', '#FFD978', '#8FD6A0', '#8EC9F0'][i % 4]} stroke="#7C5331" strokeWidth={0.8} />
        ))}
      </Svg>
    </View>
  );
});
