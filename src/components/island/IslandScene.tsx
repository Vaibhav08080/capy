/**
 * The island — fully drawn in code so every part can live and move.
 *
 * Layers (back → front):
 *   water + island + onsen  →  palms (sway)  →  items behind the onsen
 *   →  Mochi soaking  →  onsen front stones + ripple  →  steam
 *   →  items in front + wandering friends (sorted by y)  →  time-of-day tint
 *
 * Item positions are stored as 0..1 of the frame, so they look identical on every
 * screen size and in Edit mode.
 */
import { memo, useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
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

import { getFriend } from '@/data/friends';
import type { PlacedItem } from '@/store/types';
import { Mochi, type Mood } from '../mochi/Mochi';
import { ItemArt } from './ItemArt';

// ───────── geometry (viewBox 360 x 400) ─────────
export const ISLAND_ASPECT = 360 / 400;
const VB_W = 360;
const ONSEN = { cx: 180, cy: 192, rx: 60, ry: 30 };
/** y (0..1) of the onsen — items above this line are drawn behind it. */
const ONSEN_Y = ONSEN.cy / 400;
export const ITEM_SIZE_RATIO = 0.17; // item size as a share of the frame width

/** Is a point (0..1) on dry sand and not inside the onsen? Used to clamp drags. */
export function clampToIsland(x: number, y: number) {
  const cx = 0.5;
  const cy = 0.56;
  const rx = 0.38;
  const ry = 0.25;
  let dx = (x - cx) / rx;
  let dy = (y - cy) / ry;
  const d = Math.sqrt(dx * dx + dy * dy);
  if (d > 1) {
    dx /= d;
    dy /= d;
  }
  return { x: cx + dx * rx, y: cy + dy * ry };
}

const FRIEND_SPOTS = [
  { x: 0.24, y: 0.63 },
  { x: 0.77, y: 0.6 },
  { x: 0.36, y: 0.77 },
  { x: 0.63, y: 0.75 },
  { x: 0.2, y: 0.48 },
];

export type TimeOfDay = 'day' | 'evening' | 'night';
export function timeOfDay(date = new Date()): TimeOfDay {
  const h = date.getHours();
  if (h >= 20 || h < 6) return 'night';
  if (h >= 17) return 'evening';
  return 'day';
}

type Props = {
  width: number;
  placed: PlacedItem[];
  friendIds?: string[];
  mochiMood?: Mood;
  /** 0..1 — today's progress makes the onsen steam more. */
  warmth?: number;
  time?: TimeOfDay;
  hideItems?: boolean;
  onMochiPet?: () => void;
  onLayout?: (e: LayoutChangeEvent) => void;
  children?: ReactNode;
};

export const IslandScene = memo(function IslandScene({
  width,
  placed,
  friendIds = [],
  mochiMood = 'neutral',
  warmth = 0.5,
  time = 'day',
  hideItems = false,
  onMochiPet,
  onLayout,
  children,
}: Props) {
  const height = width / ISLAND_ASPECT;
  const k = width / VB_W;
  const itemSize = width * ITEM_SIZE_RATIO;

  const sorted = hideItems ? [] : [...placed].sort((a, b) => a.y - b.y);
  const behind = sorted.filter((p) => p.y < ONSEN_Y);
  const front = sorted.filter((p) => p.y >= ONSEN_Y);

  const mochiSize = 150 * k;
  const waterline = (ONSEN.cy + 6) * k;
  const visible = mochiSize * 0.66;

  return (
    <View style={{ width, height, overflow: 'hidden' }} onLayout={onLayout}>
      <IslandBase width={width} height={height} />
      <WaterSparkles width={width} height={height} />

      <Palm left={34 * k} top={38 * k} size={92 * k} delay={0} />
      <Palm left={232 * k} top={52 * k} size={78 * k} delay={600} flipped />

      {behind.map((p) => (
        <PlacedSprite key={p.uid} item={p} width={width} height={height} size={itemSize} />
      ))}

      {/* Mochi soaking — clipped at the waterline so he sits IN the water */}
      <View
        style={{
          position: 'absolute',
          left: ONSEN.cx * k - mochiSize / 2,
          top: waterline - visible,
          width: mochiSize,
          height: visible,
          overflow: 'hidden',
        }}
      >
        <Mochi size={mochiSize} mood={mochiMood} soaking listen pettable onPet={onMochiPet} />
      </View>

      <OnsenFront width={width} height={height} />
      <Ripple left={ONSEN.cx * k} top={waterline} k={k} />
      <Steam left={ONSEN.cx * k} top={(ONSEN.cy - 6) * k} k={k} warmth={warmth} />

      {front.map((p) => (
        <PlacedSprite key={p.uid} item={p} width={width} height={height} size={itemSize} />
      ))}

      {!hideItems &&
        friendIds.slice(0, FRIEND_SPOTS.length).map((id, i) => (
          <WanderingFriend key={id} id={id} spot={FRIEND_SPOTS[i]} width={width} height={height} />
        ))}

      <Boat left={292 * k} top={344 * k} size={52 * k} />

      {time !== 'day' && (
        <View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, { backgroundColor: time === 'night' ? 'rgba(28,36,72,0.38)' : 'rgba(255,150,80,0.12)' }]}
        />
      )}
      {children}
    </View>
  );
});

// ───────── static background ─────────
function IslandBase({ width, height }: { width: number; height: number }) {
  const island =
    'M38 214 C34 132 110 96 186 98 C264 100 330 140 326 216 C322 294 258 336 180 336 C100 336 42 296 38 214 Z';
  return (
    <Svg width={width} height={height} viewBox="0 0 360 400" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8FDFD8" />
          <Stop offset="1" stopColor="#5CC3BD" />
        </LinearGradient>
        <LinearGradient id="pool" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#BFF1EC" />
          <Stop offset="1" stopColor="#86DCD5" />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={360} height={400} fill="url(#sea)" />
      {/* soft wave marks */}
      {[
        [40, 52],
        [292, 70],
        [64, 352],
        [250, 382],
        [330, 300],
        [18, 270],
      ].map(([x, y], i) => (
        <Path key={i} d={`M${x} ${y} q8 -6 16 0 q8 6 16 0`} fill="none" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={2.4} strokeLinecap="round" />
      ))}
      {/* shallow water glow + foam */}
      <Path d={island} fill="#A8EAE3" transform="translate(180 216) scale(1.08) translate(-180 -216)" />
      <Path d={island} fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={6} transform="translate(180 216) scale(1.035) translate(-180 -216)" />
      {/* island thickness + sand */}
      <Path d={island} fill="#D9B27A" transform="translate(0 9)" />
      <Path d={island} fill="#F5DFAE" stroke="#C99A5E" strokeWidth={2} />
      {/* sand speckles */}
      {[
        [110, 270],
        [252, 282],
        [86, 228],
        [292, 230],
        [200, 308],
        [150, 300],
      ].map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r={1.8} fill="#D9B27A" />
      ))}
      {/* grass + bushes at the back */}
      <Path d="M62 168 C70 124 140 104 196 108 C250 112 300 136 306 168 C270 150 230 146 186 148 C140 150 98 156 62 168 Z" fill="#9BD27F" stroke="#6FAE58" strokeWidth={2} />
      <G stroke="#4E8F44" strokeWidth={2}>
        <Circle cx={262} cy={128} r={18} fill="#6DBE6A" />
        <Circle cx={284} cy={140} r={14} fill="#7FCC74" />
        <Circle cx={244} cy={140} r={12} fill="#7FCC74" />
        <Circle cx={96} cy={140} r={12} fill="#7FCC74" />
      </G>
      {/* little rocks */}
      <Ellipse cx={74} cy={250} rx={9} ry={6} fill="#C9C2B8" stroke="#8E857B" strokeWidth={2} />
      <Ellipse cx={86} cy={256} rx={6} ry={4} fill="#B9B2A8" stroke="#8E857B" strokeWidth={2} />
      {/* dock */}
      <G stroke="#5E3D22" strokeWidth={2}>
        <Path d="M222 318 L262 318 L286 372 L246 372 Z" fill="#C9935C" />
        <Path d="M228 330 L268 330 M234 343 L274 343 M240 356 L280 356" />
        <Rect x={242} y={364} width={6} height={18} fill="#A87346" />
        <Rect x={282} y={364} width={6} height={18} fill="#A87346" />
      </G>
      {/* onsen: back stones + water */}
      <Stones half="back" />
      <Ellipse cx={ONSEN.cx} cy={ONSEN.cy} rx={ONSEN.rx} ry={ONSEN.ry} fill="url(#pool)" />
      <Ellipse cx={ONSEN.cx - 14} cy={ONSEN.cy - 10} rx={18} ry={4} fill="#FFFFFF" opacity={0.5} />
    </Svg>
  );
}

/** Stones around the hot spring. The front half is drawn OVER Mochi. */
function Stones({ half }: { half: 'back' | 'front' }) {
  const count = 18;
  const stones = Array.from({ length: count }, (_, i) => {
    const a = (i / count) * Math.PI * 2;
    return { a, x: ONSEN.cx + Math.cos(a) * (ONSEN.rx + 10), y: ONSEN.cy + Math.sin(a) * (ONSEN.ry + 9), r: 10 + (i % 3) * 1.6 };
  }).filter((st) => (half === 'front' ? Math.sin(st.a) >= -0.05 : Math.sin(st.a) < -0.05));
  return (
    <G>
      {stones.map((st, i) => (
        <Ellipse key={i} cx={st.x} cy={st.y} rx={st.r * 1.15} ry={st.r * 0.85} fill={i % 2 ? '#C9C2B8' : '#B9B2A8'} stroke="#7E756B" strokeWidth={2} />
      ))}
    </G>
  );
}

function OnsenFront({ width, height }: { width: number; height: number }) {
  return (
    <Svg pointerEvents="none" width={width} height={height} viewBox="0 0 360 400" style={StyleSheet.absoluteFill}>
      {/* a thin sheet of water in front of Mochi so he looks submerged */}
      <Path
        d={`M${ONSEN.cx - ONSEN.rx} ${ONSEN.cy} A${ONSEN.rx} ${ONSEN.ry} 0 0 0 ${ONSEN.cx + ONSEN.rx} ${ONSEN.cy} Z`}
        fill="#9FE6E0"
        opacity={0.55}
      />
      <Stones half="front" />
    </Svg>
  );
}

// ───────── living bits ─────────
function useLoop(duration: number, delay = 0) {
  const reduce = useReducedMotion();
  const v = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    v.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(v);
  }, [v, duration, delay, reduce]);
  return v;
}

function Palm({ left, top, size, delay, flipped }: { left: number; top: number; size: number; delay: number; flipped?: boolean }) {
  const sway = useLoop(2600, delay);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${(sway.value - 0.5) * 4}deg` }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top, transformOrigin: 'bottom' }, style]}>
      <ItemArt id="palm" size={size} flipped={flipped} />
    </Animated.View>
  );
}

function Boat({ left, top, size }: { left: number; top: number; size: number }) {
  const bob = useLoop(1800);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value * 3 }, { rotate: `${(bob.value - 0.5) * 5}deg` }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left, top }, style]}>
      <ItemArt id="sailboat" size={size} />
    </Animated.View>
  );
}

function Ripple({ left, top, k }: { left: number; top: number; k: number }) {
  const t = useLoop(2200);
  const w = 120 * k;
  const style = useAnimatedStyle(() => ({ opacity: 0.55 - t.value * 0.35, transform: [{ scaleX: 0.85 + t.value * 0.2 }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: left - w / 2, top: top - 6 * k, width: w, height: 12 * k }, style]}>
      <Svg width={w} height={12 * k} viewBox="0 0 120 12">
        <Ellipse cx={60} cy={6} rx={56} ry={4.5} fill="none" stroke="#FFFFFF" strokeWidth={2.2} />
      </Svg>
    </Animated.View>
  );
}

function Steam({ left, top, k, warmth }: { left: number; top: number; k: number; warmth: number }) {
  const puffs = [
    { dx: -58, delay: 0 },
    { dx: 56, delay: 900 },
    { dx: -44, delay: 1800 },
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {puffs.map((p, i) => (
        <Puff key={i} left={left + p.dx * k} top={top} k={k} delay={p.delay} strength={0.35 + warmth * 0.65} />
      ))}
    </View>
  );
}

function Puff({ left, top, k, delay, strength }: { left: number; top: number; k: number; delay: number; strength: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration: 2700, easing: Easing.out(Easing.quad) }), -1, false));
    return () => cancelAnimation(t);
  }, [t, delay, reduce]);
  const size = 26 * k;
  const style = useAnimatedStyle(() => ({
    opacity: (t.value < 0.2 ? t.value / 0.2 : 1 - (t.value - 0.2) / 0.8) * 0.75 * strength,
    transform: [{ translateY: -t.value * 50 * k }, { translateX: Math.sin(t.value * 5) * 4 * k }, { scale: 0.6 + t.value * 0.9 }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: left - size / 2, top: top - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: '#FFFFFF' }, style]} />
  );
}

function WaterSparkles({ width, height }: { width: number; height: number }) {
  const spots = [
    [0.12, 0.2, 0],
    [0.86, 0.3, 700],
    [0.1, 0.88, 1400],
    [0.9, 0.82, 400],
    [0.55, 0.95, 1000],
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.map(([x, y, d], i) => (
        <Twinkle key={i} left={x * width} top={y * height} delay={d} />
      ))}
    </View>
  );
}

function Twinkle({ left, top, delay }: { left: number; top: number; delay: number }) {
  const t = useLoop(1500, delay);
  const style = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ scale: 0.5 + t.value * 0.6 }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, style]}>
      <Svg width={12} height={12} viewBox="0 0 24 24">
        <Path d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10 Z" fill="#FFFFFF" />
      </Svg>
    </Animated.View>
  );
}

function PlacedSprite({ item, width, height, size }: { item: PlacedItem; width: number; height: number; size: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: item.x * width - size / 2, top: item.y * height - size * 0.92 }}>
      <ItemArt id={item.itemId} size={size} flipped={item.flipped} />
    </View>
  );
}

/** A capybara friend pottering around their spot. */
function WanderingFriend({ id, spot, width, height }: { id: string; spot: { x: number; y: number }; width: number; height: number }) {
  const friend = getFriend(id);
  const reduce = useReducedMotion();
  const walk = useSharedValue(0);
  const step = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    const ms = 4200 + (id.length % 4) * 600;
    walk.value = withRepeat(withSequence(withTiming(1, { duration: ms, easing: Easing.inOut(Easing.quad) }), withDelay(1500, withTiming(0, { duration: ms, easing: Easing.inOut(Easing.quad) }))), -1, false);
    step.value = withRepeat(withTiming(1, { duration: 260 }), -1, true);
    return () => {
      cancelAnimation(walk);
      cancelAnimation(step);
    };
  }, [walk, step, reduce, id]);

  const size = width * 0.15;
  const range = width * 0.07;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (walk.value - 0.5) * range }, { translateY: -step.value * 2 }],
  }));
  if (!friend) return null;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: spot.x * width - size / 2, top: spot.y * height - size * 0.95 }, style]}>
      <Mochi size={size} accessory={friend.accessory} colors={friend.colors} showOrange={false} mood="neutral" />
    </Animated.View>
  );
}
