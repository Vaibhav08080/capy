/**
 * A small hot spring with Mochi soaking in it — used on the focus session screen.
 * Same look as the island's spring: stone rim, Mochi sitting IN the water (clipped at the
 * waterline, with a soft translucent front), curling steam and a slow ripple.
 */
import { memo, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import { Mochi, type Mood } from '../mochi/Mochi';

const W = 190;
const H = 150;
const POOL = { cx: 95, cy: 108, rx: 70, ry: 24 };
const MOCHI = 112;
const VISIBLE = MOCHI * 0.6;

export const MiniOnsen = memo(function MiniOnsen({ mood, steam = 1 }: { mood: Mood; steam?: number }) {
  const waterline = POOL.cy + 4;
  return (
    <View style={{ width: W, height: H }}>
      <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Stones half="back" />
        <Ellipse cx={POOL.cx} cy={POOL.cy} rx={POOL.rx} ry={POOL.ry} fill="#9FE6E0" />
        <Ellipse cx={POOL.cx - 18} cy={POOL.cy - 8} rx={20} ry={4} fill="#FFFFFF" opacity={0.45} />
      </Svg>
      <View style={{ position: 'absolute', left: POOL.cx - MOCHI / 2, top: waterline - VISIBLE, width: MOCHI, height: VISIBLE, overflow: 'hidden' }}>
        <Mochi size={MOCHI} mood={mood} soaking listen idle />
      </View>
      <Svg pointerEvents="none" width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={StyleSheet.absoluteFill}>
        <Path d={`M${POOL.cx - POOL.rx} ${POOL.cy} A${POOL.rx} ${POOL.ry} 0 0 0 ${POOL.cx + POOL.rx} ${POOL.cy} Z`} fill="#BFF1EC" opacity={0.6} />
        <Stones half="front" />
      </Svg>
      <Ripple top={waterline} />
      <Wisp left={POOL.cx - 58} top={POOL.cy - 10} delay={0} strength={steam} />
      <Wisp left={POOL.cx + 56} top={POOL.cy - 10} delay={1700} strength={steam} flip />
      <Wisp left={POOL.cx - 42} top={POOL.cy - 14} delay={3300} strength={steam} flip />
    </View>
  );
});

function Stones({ half }: { half: 'back' | 'front' }) {
  const n = 16;
  const stones = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return { a, x: POOL.cx + Math.cos(a) * (POOL.rx + 8), y: POOL.cy + Math.sin(a) * (POOL.ry + 7), r: 8.5 + (i % 3) * 1.3 };
  }).filter((st) => (half === 'front' ? Math.sin(st.a) >= -0.05 : Math.sin(st.a) < -0.05));
  return (
    <G>
      {stones.map((st, i) => (
        <Ellipse key={i} cx={st.x} cy={st.y} rx={st.r * 1.15} ry={st.r * 0.85} fill={i % 2 ? '#C9C2B8' : '#B9B2A8'} stroke="#7E756B" strokeWidth={1.8} />
      ))}
    </G>
  );
}

function useLoop(duration: number, delay = 0, reverse = true) {
  const reduce = useReducedMotion();
  const v = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    v.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: reverse ? Easing.inOut(Easing.sin) : Easing.out(Easing.sin) }), -1, reverse));
    return () => cancelAnimation(v);
  }, [v, duration, delay, reverse, reduce]);
  return v;
}

function Ripple({ top }: { top: number }) {
  const t = useLoop(3200);
  const w = 120;
  const style = useAnimatedStyle(() => ({ opacity: 0.85 - t.value * 0.35, transform: [{ scaleX: 0.92 + t.value * 0.12 }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: POOL.cx - w / 2, top: top - 6, width: w, height: 12 }, style]}>
      <Svg width={w} height={12} viewBox="0 0 120 12">
        <Ellipse cx={60} cy={6} rx={48} ry={4.2} fill="#E6FAF7" fillOpacity={0.6} />
        <Ellipse cx={60} cy={6} rx={56} ry={5} fill="none" stroke="#FFFFFF" strokeWidth={1.5} />
      </Svg>
    </Animated.View>
  );
}

function Wisp({ left, top, delay, strength, flip }: { left: number; top: number; delay: number; strength: number; flip?: boolean }) {
  const t = useLoop(5600, delay, false);
  const w = 20;
  const h = 40;
  const style = useAnimatedStyle(() => ({
    opacity: (t.value < 0.3 ? t.value / 0.3 : 1 - (t.value - 0.3) / 0.7) * 0.8 * strength,
    transform: [{ translateY: -t.value * 46 }, { translateX: Math.sin(t.value * 3.2) * 4 }, { scaleX: flip ? -1 : 1 }, { scale: 0.75 + t.value * 0.5 }],
  }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: left - w / 2, top: top - h, width: w, height: h }, style]}>
      <Svg width={w} height={h} viewBox="0 0 22 44">
        <Path d="M11 42 C3 34 19 28 11 20 C4 13 16 8 11 2" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" />
      </Svg>
    </Animated.View>
  );
}
