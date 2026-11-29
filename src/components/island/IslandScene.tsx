/**
 * The island — fully drawn in code so every part can live and move.
 *
 * It GROWS with the story (`stage` = chapters completed, 0..6):
 *   0  a tiny foggy sandbar, the spring is cold and grey
 *   1  the spring is warm (steam), grass appears
 *   2  two palm trees
 *   3  the island grows, a dock appears
 *   4  a boat rests by the dock
 *   5  the island grows again, lanterns around the spring
 *   6  festival flags
 *
 * Layers (back → front):
 *   water + island + onsen  →  palms  →  items behind the onsen  →  Mochi soaking
 *   →  onsen front stones + ripple  →  steam  →  items in front + friends  →  tint
 *
 * Performance: every layer is memoized, so ticking a habit only re-renders what changed
 * (e.g. steam strength), not the whole SVG. All motion runs on the UI thread.
 *
 * Interactive: tap the water/sand and Mochi looks there (a soft ripple appears);
 * tap palms, the boat, critters and friends and they respond.
 */
import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import { colors } from '@/theme';
import { getFriend } from '@/data/friends';
import { feedback } from '@/lib/feedback';
import { playSound } from '@/lib/sound';
import { mochiLook, mochiReact } from '@/store/mochiBus';
import type { PlacedItem } from '@/store/types';
import { clampToIsland, islandScale } from '@/lib/islandGeometry';
import { Mochi, type Mood } from '../mochi/Mochi';
import type { EventDecor } from '@/data/events';
import { ItemArt } from './ItemArt';
import { AnniversaryBanner, CloudShadows, Crab, Diyas, EveningGlow, Fireflies, Fireworks, Fish, Gull, HoliColours, NightSky, NightTint, Rain, YuzuBath } from './WorldLife';

// ───────── geometry (viewBox 360 x 400) ─────────
export const ISLAND_ASPECT = 360 / 400;
const VB_W = 360;
const VB_H = 400;
const ONSEN = { cx: 180, cy: 192, rx: 60, ry: 30 };
const CENTER = { x: 180, y: 216 }; // the island grows around this point
const sx = (x: number, s: number) => CENTER.x + (x - CENTER.x) * s;
const sy = (y: number, s: number) => CENTER.y + (y - CENTER.y) * s;
/** y (0..1) of the onsen — items above this line are drawn behind it. */
const ONSEN_Y = ONSEN.cy / VB_H;
export const ITEM_SIZE_RATIO = 0.17; // item size as a share of the frame width

export { clampToIsland, islandScale };

/** Seats around the campfire (offsets in 0..1 of the frame). */
const CAMP_RING: [number, number][] = [
  [-0.09, 0.01], [0.09, 0.01], [-0.05, 0.06], [0.05, 0.06], [0, 0.08], [-0.12, 0.05], [0.12, 0.05], [0, -0.04],
];

const FRIEND_SPOTS = [
  { x: 0.25, y: 0.66 },
  { x: 0.76, y: 0.64 },
  { x: 0.38, y: 0.77 },
  { x: 0.62, y: 0.77 },
  { x: 0.2, y: 0.54 },
  { x: 0.81, y: 0.53 },
  { x: 0.5, y: 0.8 },
  { x: 0.13, y: 0.64 },
];

export type TimeOfDay = 'day' | 'evening' | 'night';
export function timeOfDay(date = new Date()): TimeOfDay {
  const h = date.getHours();
  if (h >= 20 || h < 6) return 'night';
  if (h >= 17) return 'evening';
  return 'day';
}

const sine = Easing.inOut(Easing.sin);

type Props = {
  width: number;
  placed: PlacedItem[];
  friendIds?: string[];
  mochiMood?: Mood;
  /** 0..1 — today's progress makes the onsen steam more. */
  warmth?: number;
  time?: TimeOfDay;
  /** A calendar event that changes the island today (Yuzu Day, Diwali…). */
  event?: EventDecor | null;
  /** Turn off ambient creatures (e.g. small previews). */
  ambient?: boolean;
  /** Story stage 0..6 (defaults to the full island). */
  stage?: number;
  hideItems?: boolean;
  /** Tapping things on the island (off in Decorate, where you drag). */
  interactive?: boolean;
  onMochiPet?: () => void;
  /** Days you showed up: Mochi scratches a tally line for each on the wooden post. */
  tally?: number;
  /** Mailbox: shown once mail exists; flag up when something is unread. */
  mailbox?: 'none' | 'empty' | 'unread';
  onMailbox?: () => void;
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
  stage = 6,
  event = null,
  ambient = true,
  hideItems = false,
  interactive = true,
  onMochiPet,
  tally = 0,
  mailbox = 'none',
  onMailbox,
  onLayout,
  children,
}: Props) {
  const height = width / ISLAND_ASPECT;
  const k = width / VB_W;
  const s = islandScale(stage);
  const itemSize = width * ITEM_SIZE_RATIO;
  const warm = stage >= 1;

  const campfire = useMemo(() => placed.find((p) => p.itemId.split('@')[0] === 'campfire'), [placed]);
  const hammock = useMemo(() => placed.find((p) => p.itemId.split('@')[0] === 'hammock'), [placed]);
  const { behind, front } = useMemo(() => {
    const sorted = hideItems ? [] : [...placed].sort((a, b) => a.y - b.y);
    return { behind: sorted.filter((p) => p.y < ONSEN_Y), front: sorted.filter((p) => p.y >= ONSEN_Y) };
  }, [placed, hideItems]);

  const mochiSize = 128 * k;
  const waterline = (ONSEN.cy + 6) * k;
  const visible = mochiSize * 0.6; // head + shoulders above the water

  // tap the scene → Mochi looks there + a soft ripple
  const [taps, setTaps] = useState<{ id: number; x: number; y: number }[]>([]);
  const onSceneTap = useCallback(
    (e: GestureResponderEvent) => {
      const { locationX: x, locationY: y } = e.nativeEvent;
      mochiLook((x / width - 0.5) * 2.4);
      const id = Date.now();
      setTaps((t) => [...t.slice(-2), { id, x, y }]);
      setTimeout(() => setTaps((t) => t.filter((p) => p.id !== id)), 1500);
    },
    [width],
  );

  const scene = (
    <View style={{ width, height, overflow: 'hidden' }} onLayout={onLayout}>
      <IslandBase width={width} height={height} stage={stage} />
      <WaterSparkles width={width} height={height} />
      {interactive && (
        <Pressable accessible={false} style={StyleSheet.absoluteFill} onPress={onSceneTap}>
          {taps.map((t) => (
            <TapRipple key={t.id} x={t.x} y={t.y} k={k} />
          ))}
        </Pressable>
      )}

      {stage >= 6 && <Bunting width={width} height={height} />}
      {stage >= 2 && (
        <>
          <Palm left={sx(80, s) * k} top={sy(130, s) * k} size={92 * k * s} delay={0} interactive={interactive} />
          <Palm left={sx(271, s) * k} top={sy(130, s) * k} size={78 * k * s} delay={900} flipped interactive={interactive} />
        </>
      )}

      {stage >= 2 && tally > 0 && <TallyPost left={sx(104, s) * k} top={sy(150, s) * k} k={k} count={tally} />}
      {mailbox !== 'none' && (
        <Mailbox left={(stage >= 3 ? 296 : sx(262, s)) * k} top={(stage >= 3 ? 246 : sy(262, s)) * k} k={k} unread={mailbox === 'unread'} onPress={interactive ? onMailbox : undefined} />
      )}

      {behind.map((p) => (
        <PlacedSprite key={p.uid} item={p} width={width} height={height} size={itemSize} interactive={interactive} />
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
        <Mochi size={mochiSize} mood={mochiMood} soaking listen idle pettable onPet={onMochiPet} />
      </View>

      <OnsenFront width={width} height={height} warm={warm} />
      <Ripple left={ONSEN.cx * k} top={waterline} k={k} />
      {warm && <Steam left={ONSEN.cx * k} top={(ONSEN.cy - 6) * k} k={k} warmth={warmth} />}
      {stage >= 5 && <Lanterns k={k} glow={time !== 'day'} />}

      {front.map((p) => (
        <PlacedSprite key={p.uid} item={p} width={width} height={height} size={itemSize} interactive={interactive} />
      ))}

      {!hideItems &&
        friendIds.slice(0, FRIEND_SPOTS.length).map((id, i) => {
          const spot = FRIEND_SPOTS[i];
          // decorations get used: someone naps in the hammock, everyone gathers at the campfire after dark
          if (hammock && i === 0) {
            return <WanderingFriend key={id} id={id} x={hammock.x} y={hammock.y - 0.035} width={width} height={height} interactive={interactive} napping />;
          }
          const ring = campfire && time !== 'day' ? CAMP_RING[(hammock ? i - 1 : i) % CAMP_RING.length] : null;
          const x = ring ? campfire!.x + ring[0] : 0.5 + (spot.x - 0.5) * s;
          const y = ring ? campfire!.y + ring[1] : 0.54 + (spot.y - 0.54) * s;
          return <WanderingFriend key={id} id={id} x={x} y={y} width={width} height={height} interactive={interactive} />;
        })}

      {stage >= 4 && <Boat left={300 * k} top={258 * k} size={50 * k} interactive={interactive} />}

      {ambient && stage >= 1 && <Crab left={sx(96, s) * k} top={sy(300, s) * k} k={k} />}
      {ambient && time === 'day' && <CloudShadows width={width} k={k} />}
      {event === 'yuzu' && <YuzuBath cx={ONSEN.cx} cy={ONSEN.cy} k={k} />}
      {event === 'diwali' && <Diyas k={k} scale={s} />}
      {event === 'holi' && <HoliColours k={k} />}
      {event === 'anniversary' && <AnniversaryBanner k={k} />}

      {stage === 0 && <Fog />}
      {time === 'evening' && <EveningGlow width={width} height={height} />}
      {time === 'night' && (
        <>
          <NightTint width={width} height={height} />
          <NightSky width={width} height={height} k={k} />
          {stage >= 2 && <Fireflies k={k} />}
        </>
      )}
      {ambient && time !== 'night' && <Gull width={width} k={k} />}
      {ambient && (
        <>
          <Fish left={30 * k} top={350 * k} k={k} delay={4000} />
          <Fish left={300 * k} top={340 * k} k={k} delay={11000} />
        </>
      )}
      {event === 'rain' && <Rain width={width} height={height} k={k} />}
      {event === 'newyear' && time !== 'day' && <Fireworks k={k} />}
      {children}
    </View>
  );
  return scene;
});

// ───────── static background (memoized: only redraws when the stage changes) ─────────
const ISLAND_PATH = 'M38 214 C34 132 110 96 186 98 C264 100 330 140 326 216 C322 294 258 336 180 336 C100 336 42 296 38 214 Z';

const IslandBase = memo(function IslandBase({ width, height, stage }: { width: number; height: number; stage: number }) {
  const s = islandScale(stage);
  const grow = `translate(${CENTER.x} ${CENTER.y}) scale(${s}) translate(${-CENTER.x} ${-CENTER.y})`;
  const warm = stage >= 1;
  return (
    <Svg width={width} height={height} viewBox="0 0 360 400" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={`sea${warm ? 1 : 0}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={warm ? '#8FDFD8' : '#A9CFD0'} />
          <Stop offset="1" stopColor={warm ? '#5CC3BD' : '#7FAFB2'} />
        </LinearGradient>
        <LinearGradient id={`pool${warm ? 1 : 0}`} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={warm ? '#BFF1EC' : '#C9D6D8'} />
          <Stop offset="1" stopColor={warm ? '#86DCD5' : '#9DB2B5'} />
        </LinearGradient>
      </Defs>
      <Rect x={0} y={0} width={360} height={400} fill={`url(#sea${warm ? 1 : 0})`} />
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

      <G transform={grow}>
        {/* shallow water glow + foam */}
        <Path d={ISLAND_PATH} fill={warm ? '#A8EAE3' : '#BCD6D6'} transform="translate(180 216) scale(1.08) translate(-180 -216)" />
        <Path d={ISLAND_PATH} fill="none" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={6} transform="translate(180 216) scale(1.035) translate(-180 -216)" />
        {/* island thickness + sand */}
        <Path d={ISLAND_PATH} fill="#D9B27A" transform="translate(0 9)" />
        <Path d={ISLAND_PATH} fill="#F5DFAE" stroke="#C99A5E" strokeWidth={2} />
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
        {warm && (
          <>
            <Path d="M62 168 C70 124 140 104 196 108 C250 112 300 136 306 168 C270 150 230 146 186 148 C140 150 98 156 62 168 Z" fill="#9BD27F" stroke="#6FAE58" strokeWidth={2} />
            <G stroke="#4E8F44" strokeWidth={2}>
              <Circle cx={262} cy={128} r={18} fill="#6DBE6A" />
              <Circle cx={284} cy={140} r={14} fill="#7FCC74" />
              <Circle cx={244} cy={140} r={12} fill="#7FCC74" />
              <Circle cx={96} cy={140} r={12} fill="#7FCC74" />
            </G>
          </>
        )}
        <Ellipse cx={74} cy={250} rx={9} ry={6} fill="#C9C2B8" stroke="#8E857B" strokeWidth={2} />
        <Ellipse cx={86} cy={256} rx={6} ry={4} fill="#B9B2A8" stroke="#8E857B" strokeWidth={2} />
        {/* a seashell */}
        <Path d="M276 262 q6 -10 12 0 z" fill="#FFD9C9" stroke="#C98A7A" strokeWidth={1.5} />
      </G>

      {stage >= 3 && (
        <G stroke="#5E3D22" strokeWidth={2}>
          {/* a little pier on the right side of the island */}
          <Rect x={318} y={262} width={6} height={20} fill="#A87346" />
          <Rect x={346} y={262} width={6} height={20} fill="#A87346" />
          <Path d="M292 244 L356 244 L356 266 L292 266 Z" fill="#C9935C" />
          <Path d="M306 244 L306 266 M320 244 L320 266 M334 244 L334 266" />
        </G>
      )}
      {/* onsen: back stones + water (the spring never scales, Mochi lives there) */}
      <Stones half="back" />
      <Ellipse cx={ONSEN.cx} cy={ONSEN.cy} rx={ONSEN.rx} ry={ONSEN.ry} fill={`url(#pool${warm ? 1 : 0})`} />
      <Ellipse cx={ONSEN.cx - 14} cy={ONSEN.cy - 10} rx={18} ry={4} fill="#FFFFFF" opacity={0.5} />
    </Svg>
  );
});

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

const OnsenFront = memo(function OnsenFront({ width, height, warm }: { width: number; height: number; warm: boolean }) {
  return (
    <Svg pointerEvents="none" width={width} height={height} viewBox="0 0 360 400" style={StyleSheet.absoluteFill}>
      <Path d={`M${ONSEN.cx - ONSEN.rx} ${ONSEN.cy} A${ONSEN.rx} ${ONSEN.ry} 0 0 0 ${ONSEN.cx + ONSEN.rx} ${ONSEN.cy} Z`} fill={warm ? '#9FE6E0' : '#B7C7CA'} opacity={0.55} />
      <Stones half="front" />
    </Svg>
  );
});

// ───────── living bits ─────────
function useLoop(duration: number, delay = 0) {
  const reduce = useReducedMotion();
  const v = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    v.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: sine }), -1, true));
    return () => cancelAnimation(v);
  }, [v, duration, delay, reduce]);
  return v;
}

/** A soft "boop" wiggle for anything you tap. */
function useWiggle() {
  const w = useSharedValue(0);
  const wiggle = useCallback(
    (strength = 1) => {
      w.value = withSequence(
        withTiming(-6 * strength, { duration: 140, easing: sine }),
        withTiming(5 * strength, { duration: 220, easing: sine }),
        withTiming(-3 * strength, { duration: 220, easing: sine }),
        withSpring(0, { damping: 12, stiffness: 120 }),
      );
    },
    [w],
  );
  return [w, wiggle] as const;
}

const Palm = memo(function Palm({ left, top, size, delay, flipped, interactive }: { left: number; top: number; size: number; delay: number; flipped?: boolean; interactive: boolean }) {
  const sway = useLoop(3400, delay);
  const [shake, wiggle] = useWiggle();
  const coconut = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${(sway.value - 0.5) * 3.5 + shake.value}deg` }] }));
  const coconutStyle = useAnimatedStyle(() => ({
    opacity: coconut.value > 0 && coconut.value < 1 ? 1 : 0,
    transform: [{ translateY: Math.min(coconut.value, 0.6) * size * 1.15 }, { rotate: `${coconut.value * 220}deg` }],
  }));
  const onPress = () => {
    feedback.tap();
    playSound('plok');
    wiggle(1.4);
    mochiLook(left < 150 ? -1 : 1);
    coconut.value = 0.001;
    coconut.value = withSequence(withTiming(0.6, { duration: 520, easing: Easing.in(Easing.quad) }), withDelay(900, withTiming(1, { duration: 300 })));
  };
  const box = { position: 'absolute' as const, left: left - size / 2, top: top - size };
  return (
    <>
      <Animated.View pointerEvents={interactive ? 'auto' : 'none'} style={[box, { transformOrigin: 'bottom' }, style]}>
        <Pressable accessibilityLabel="Palm tree" onPress={interactive ? onPress : undefined} disabled={!interactive}>
          <ItemArt id="palm" size={size} flipped={flipped} />
        </Pressable>
      </Animated.View>
      <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: left - size * 0.08, top: top - size * 0.72 }, coconutStyle]}>
        <Svg width={size * 0.16} height={size * 0.16} viewBox="0 0 20 20">
          <Circle cx={10} cy={10} r={8} fill="#8A5A34" stroke="#5E3D22" strokeWidth={2} />
          <Circle cx={7} cy={8} r={1.4} fill="#5E3D22" />
          <Circle cx={12} cy={7} r={1.4} fill="#5E3D22" />
        </Svg>
      </Animated.View>
    </>
  );
});

const Boat = memo(function Boat({ left, top, size, interactive }: { left: number; top: number; size: number; interactive: boolean }) {
  const bob = useLoop(2600);
  const [rock, wiggle] = useWiggle();
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value * 3 }, { rotate: `${(bob.value - 0.5) * 5 + rock.value * 1.5}deg` }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, style]}>
      <Pressable
        accessibilityLabel="Boat"
        disabled={!interactive}
        onPress={() => {
          feedback.tap();
          playSound('bubbles');
          wiggle(1.5);
          mochiLook(1);
        }}
      >
        <ItemArt id="sailboat" size={size} />
      </Pressable>
    </Animated.View>
  );
});

const Ripple = memo(function Ripple({ left, top, k }: { left: number; top: number; k: number }) {
  const t = useLoop(3000);
  const w = 120 * k;
  const style = useAnimatedStyle(() => ({ opacity: 0.85 - t.value * 0.35, transform: [{ scaleX: 0.92 + t.value * 0.12 }] }));
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: left - w / 2, top: top - 6 * k, width: w, height: 12 * k }, style]}>
      <Svg width={w} height={12 * k} viewBox="0 0 120 12">
        {/* the water lapping around his body */}
        <Ellipse cx={60} cy={6} rx={50} ry={4.5} fill="#E6FAF7" fillOpacity={0.55} />
        <Ellipse cx={60} cy={6} rx={56} ry={5} fill="none" stroke="#FFFFFF" strokeWidth={1.6} strokeOpacity={0.9} />
      </Svg>
    </Animated.View>
  );
});

/** Ring that spreads where you tapped, like touching still water. */
function TapRipple({ x, y, k }: { x: number; y: number; k: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withTiming(1, { duration: 1300, easing: Easing.out(Easing.cubic) });
  }, [t]);
  const size = 60 * k;
  const style = useAnimatedStyle(() => ({ opacity: 0.7 * (1 - t.value), transform: [{ scale: 0.2 + t.value }] }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[{ position: 'absolute', left: x - size / 2, top: y - size / 4, width: size, height: size / 2, borderRadius: size, borderWidth: 2, borderColor: '#FFFFFF' }, style]}
    />
  );
}

/** Soft wisps of steam that curl up beside Mochi (never over his face). */
const Steam = memo(function Steam({ left, top, k, warmth }: { left: number; top: number; k: number; warmth: number }) {
  const wisps = [
    { dx: -56, delay: 0, flip: false },
    { dx: 52, delay: 1500, flip: true },
    { dx: -40, delay: 2900, flip: true },
    { dx: 42, delay: 4100, flip: false },
    { dx: -66, delay: 5200, flip: true },
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {wisps.map((w, i) => (
        <Wisp key={i} left={left + w.dx * k} top={top} k={k} delay={w.delay} flip={w.flip} strength={0.3 + warmth * 0.7} />
      ))}
    </View>
  );
});

function Wisp({ left, top, k, delay, flip, strength }: { left: number; top: number; k: number; delay: number; flip: boolean; strength: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    t.value = withDelay(delay, withRepeat(withTiming(1, { duration: 5600, easing: Easing.out(Easing.sin) }), -1, false));
    return () => cancelAnimation(t);
  }, [t, delay, reduce]);
  const w = 22 * k;
  const h = 44 * k;
  const style = useAnimatedStyle(() => ({
    opacity: (t.value < 0.3 ? t.value / 0.3 : 1 - (t.value - 0.3) / 0.7) * 0.75 * strength,
    transform: [{ translateY: -t.value * 50 * k }, { translateX: Math.sin(t.value * 3.2) * 4 * k }, { scaleX: flip ? -1 : 1 }, { scale: 0.75 + t.value * 0.5 }],
  }));
  return (
    <Animated.View style={[{ position: 'absolute', left: left - w / 2, top: top - h, width: w, height: h }, style]}>
      <Svg width={w} height={h} viewBox="0 0 22 44">
        <Path d="M11 42 C3 34 19 28 11 20 C4 13 16 8 11 2" fill="none" stroke="#FFFFFF" strokeWidth={4.5} strokeLinecap="round" strokeOpacity={0.9} />
      </Svg>
    </Animated.View>
  );
}

const WaterSparkles = memo(function WaterSparkles({ width, height }: { width: number; height: number }) {
  const spots = [
    [0.12, 0.2, 0],
    [0.86, 0.3, 900],
    [0.1, 0.88, 1800],
    [0.9, 0.82, 500],
    [0.55, 0.95, 1300],
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.map(([x, y, d], i) => (
        <Twinkle key={i} left={x * width} top={y * height} delay={d} />
      ))}
    </View>
  );
});

function Twinkle({ left, top, delay }: { left: number; top: number; delay: number }) {
  const t = useLoop(2200, delay);
  const style = useAnimatedStyle(() => ({ opacity: t.value * 0.9, transform: [{ scale: 0.5 + t.value * 0.5 }] }));
  return (
    <Animated.View style={[{ position: 'absolute', left, top }, style]}>
      <Svg width={12} height={12} viewBox="0 0 24 24">
        <Path d="M12 1 L14 10 L23 12 L14 14 L12 23 L10 14 L1 12 L10 10 Z" fill="#FFFFFF" />
      </Svg>
    </Animated.View>
  );
}

/** Cold morning fog over the sandbar (chapter 0 only). */
function Fog() {
  const t = useLoop(6000);
  const style = useAnimatedStyle(() => ({ opacity: 0.28 + t.value * 0.12, transform: [{ translateX: (t.value - 0.5) * 18 }] }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 360 400" preserveAspectRatio="none">
        <Ellipse cx={20} cy={90} rx={100} ry={36} fill="#FFFFFF" />
        <Ellipse cx={340} cy={70} rx={110} ry={34} fill="#FFFFFF" />
        <Ellipse cx={110} cy={340} rx={130} ry={36} fill="#FFFFFF" />
        <Ellipse cx={320} cy={360} rx={100} ry={30} fill="#FFFFFF" />
      </Svg>
    </Animated.View>
  );
}

/** A little wooden post where Mochi scratches a line for every day you show up (groups of 5). */
const TallyPost = memo(function TallyPost({ left, top, k, count }: { left: number; top: number; k: number; count: number }) {
  const shown = Math.min(count, 20);
  const w = 30 * k;
  const h = 40 * k;
  const marks: ReactNode[] = [];
  for (let i = 0; i < shown; i++) {
    const group = Math.floor(i / 5);
    const inGroup = i % 5;
    const gx = 5 + (group % 2) * 11;
    const gy = 6 + Math.floor(group / 2) * 13;
    marks.push(
      inGroup < 4 ? (
        <Path key={i} d={`M${gx + inGroup * 2.2} ${gy} L${gx + inGroup * 2.2} ${gy + 9}`} stroke="#5E3D22" strokeWidth={1.2} strokeLinecap="round" />
      ) : (
        <Path key={i} d={`M${gx - 1} ${gy + 7} L${gx + 8} ${gy + 2}`} stroke="#5E3D22" strokeWidth={1.2} strokeLinecap="round" />
      ),
    );
  }
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: left - w / 2, top: top - h, width: w, height: h }}>
      <Svg width={w} height={h} viewBox="0 0 30 40">
        <Rect x={13} y={30} width={4} height={10} fill="#A87346" stroke="#5E3D22" strokeWidth={1.2} />
        <Rect x={1} y={1} width={28} height={31} rx={3} fill="#E3B57E" stroke="#5E3D22" strokeWidth={1.6} />
        {marks}
        {count > 20 && <Circle cx={25} cy={28} r={1.6} fill="#5E3D22" />}
      </Svg>
    </View>
  );
});

/** The mailbox. Its little red flag is up when a postcard is waiting. */
const Mailbox = memo(function Mailbox({ left, top, k, unread, onPress }: { left: number; top: number; k: number; unread: boolean; onPress?: () => void }) {
  const wave = useLoop(1400);
  const [w, wiggle] = useWiggle();
  const flagStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${unread ? (wave.value - 0.5) * 10 : 0}deg` }] }));
  const boxStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${w.value}deg` }] }));
  const size = 34 * k;
  return (
    <Animated.View style={[{ position: 'absolute', left: left - size / 2, top: top - size, width: size, height: size, transformOrigin: 'bottom' }, boxStyle]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={unread ? 'Mailbox: a postcard is waiting' : 'Mailbox'}
        disabled={!onPress}
        onPress={() => {
          feedback.tap();
          playSound('plok');
          wiggle(1);
          onPress?.();
        }}
        hitSlop={8}
      >
        <Svg width={size} height={size} viewBox="0 0 34 34">
          <Rect x={15} y={18} width={4} height={16} fill="#A87346" stroke="#5E3D22" strokeWidth={1.4} />
          <Path d="M5 20 L5 12 C5 6 11 4 15 4 L25 4 C29 4 31 8 31 12 L31 20 Z" fill="#8EC9F0" stroke="#5E3D22" strokeWidth={1.8} />
          <Path d="M5 12 C5 7 12 6 14 12 L14 20" fill="none" stroke="#5E3D22" strokeWidth={1.4} />
        </Svg>
        <Animated.View style={[{ position: 'absolute', left: size * 0.78, top: size * (unread ? 0.02 : 0.3), transformOrigin: 'left bottom' }, flagStyle]}>
          <Svg width={size * 0.3} height={size * 0.36} viewBox="0 0 10 12">
            <Rect x={0} y={0} width={1.6} height={12} fill="#5E3D22" />
            <Path d="M1.6 0 L10 2.5 L1.6 5 Z" fill="#E8584A" stroke="#5E3D22" strokeWidth={0.6} />
          </Svg>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
});

/** Paper lanterns around the spring; they glow in the evening. */
const Lanterns = memo(function Lanterns({ k, glow }: { k: number; glow: boolean }) {
  const spots = [
    [98, 176],
    [262, 176],
    [120, 236],
    [240, 236],
  ];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {spots.map(([x, y], i) => (
        <Lantern key={i} left={x * k} top={y * k} k={k} glow={glow} delay={i * 500} />
      ))}
    </View>
  );
});

function Lantern({ left, top, k, glow, delay }: { left: number; top: number; k: number; glow: boolean; delay: number }) {
  const t = useLoop(2400, delay);
  const glowStyle = useAnimatedStyle(() => ({ opacity: glow ? 0.35 + t.value * 0.25 : 0, transform: [{ scale: 0.9 + t.value * 0.15 }] }));
  const g = 46 * k;
  return (
    <View style={{ position: 'absolute', left: left - 10 * k, top: top - 34 * k }}>
      <Animated.View style={[{ position: 'absolute', left: 10 * k - g / 2, top: 10 * k - g / 2, width: g, height: g, borderRadius: g, backgroundColor: '#FFC56B' }, glowStyle]} />
      <Svg width={20 * k} height={36 * k} viewBox="0 0 20 36">
        <Rect x={9} y={14} width={2} height={22} fill="#5E3D22" />
        <Rect x={3} y={2} width={14} height={16} rx={6} fill="#FF9F5A" stroke="#5E3D22" strokeWidth={1.6} />
        <Path d="M3 7 H17 M3 12 H17" stroke="#C46A16" strokeWidth={1} />
      </Svg>
    </View>
  );
}

/** Festival flags strung across the island (final chapter). */
const Bunting = memo(function Bunting({ width, height }: { width: number; height: number }) {
  const t = useLoop(3000);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: (t.value - 0.5) * 3 }] }));
  const colors = ['#FF8C9B', '#FFD978', '#8FD6A0', '#8EC9F0', '#FFB36B'];
  const flags = Array.from({ length: 11 }, (_, i) => {
    const x = 70 + i * 22;
    const y = 96 + Math.sin((i / 10) * Math.PI) * 20;
    return { x, y, c: colors[i % colors.length] };
  });
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={width} height={height} viewBox="0 0 360 400">
        <Path d="M60 92 Q180 132 300 92" fill="none" stroke="#7C5331" strokeWidth={1.6} />
        {flags.map((f, i) => (
          <Path key={i} d={`M${f.x - 7} ${f.y} L${f.x + 7} ${f.y} L${f.x} ${f.y + 14} Z`} fill={f.c} stroke="#7C5331" strokeWidth={1} />
        ))}
      </Svg>
    </Animated.View>
  );
});

const CRITTERS: string[] = ['ducky', 'frog', 'turtle', 'mushroom', 'flowers', 'sakura', 'lantern', 'campfire', 'crab', 'seagull', 'snail', 'chick', 'flamingo', 'sunflower', 'wildflowers', 'rubberring', 'windmill', 'balloon', 'capystatue'];

const PlacedSprite = memo(function PlacedSprite({ item, width, height, size, interactive }: { item: PlacedItem; width: number; height: number; size: number; interactive: boolean }) {
  const hop = useSharedValue(0);
  const [w, wiggle] = useWiggle();
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: hop.value }, { rotate: `${w.value}deg` }] }));
  const tappable = interactive && CRITTERS.includes(item.itemId.split('@')[0]);
  const onPress = () => {
    feedback.tap();
    playSound(item.itemId === 'frog' || item.itemId === 'ducky' ? 'bubbles' : 'plok');
    hop.value = withSequence(withTiming(-size * 0.18, { duration: 220, easing: Easing.out(Easing.quad) }), withSpring(0, { damping: 9, stiffness: 140 }));
    wiggle(0.8);
    mochiLook((item.x - 0.5) * 2.4);
  };
  return (
    <Animated.View pointerEvents={tappable ? 'auto' : 'none'} style={[{ position: 'absolute', left: item.x * width - size / 2, top: item.y * height - size * 0.92, transformOrigin: 'bottom' }, style]}>
      <Pressable disabled={!tappable} onPress={onPress} accessibilityLabel={item.itemId}>
        <ItemArt id={item.itemId} size={size} flipped={item.flipped} />
      </Pressable>
    </Animated.View>
  );
});

/** A capybara friend pottering around their spot. Tap them and they say hi. */
const WanderingFriend = memo(function WanderingFriend({ id, x, y, width, height, interactive, napping = false }: { id: string; x: number; y: number; width: number; height: number; interactive: boolean; napping?: boolean }) {
  const friend = getFriend(id);
  const reduce = useReducedMotion();
  const walk = useSharedValue(0);
  const step = useSharedValue(0);
  const hop = useSharedValue(0);
  const [talking, setTalking] = useState(false);
  const [lineIdx, setLineIdx] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (reduce || napping) return;
    const ms = 5200 + (id.length % 4) * 700;
    walk.value = withRepeat(withSequence(withTiming(1, { duration: ms, easing: sine }), withDelay(2200, withTiming(0, { duration: ms, easing: sine })), withDelay(2200, withTiming(0, { duration: 0 }))), -1, false);
    step.value = withRepeat(withTiming(1, { duration: 620, easing: sine }), -1, true);
    return () => {
      cancelAnimation(walk);
      cancelAnimation(step);
    };
  }, [walk, step, reduce, id, napping]);

  const size = width * 0.15;
  const range = width * 0.06;
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: (walk.value - 0.5) * range }, { translateY: -step.value * 1.5 + hop.value }],
  }));
  if (!friend) return null;

  const onPress = () => {
    feedback.tap();
    playSound('pop');
    hop.value = withSequence(withTiming(-size * 0.2, { duration: 220, easing: Easing.out(Easing.quad) }), withSpring(0, { damping: 9, stiffness: 140 }));
    setLineIdx((i) => (i + 1) % friend.lines.length);
    setTalking(true);
    mochiReact('happy');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTalking(false), 4200);
  };

  return (
    <Animated.View pointerEvents={interactive ? 'box-none' : 'none'} style={[{ position: 'absolute', left: x * width - size / 2, top: y * height - size * 0.95 }, style]}>
      {talking && (
        <View pointerEvents="none" style={[styles.friendBubble, { bottom: size * 1.02, left: size / 2 - 80 }]}>
          <AppText variant="caption" color={colors.textSoft} style={{ textAlign: 'center' }}>
            {friend.name.toUpperCase()}
          </AppText>
          <AppText variant="caption" style={{ textAlign: 'center' }}>
            {friend.lines[lineIdx]}
          </AppText>
        </View>
      )}
      <Pressable disabled={!interactive} onPress={onPress} accessibilityLabel={friend.name}>
        <Mochi size={size} accessory={friend.accessory} colors={friend.colors} showOrange={false} mood={talking ? 'happy' : napping ? 'asleep' : 'neutral'} />
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  friendBubble: {
    position: 'absolute',
    width: 160,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: colors.cream,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
});

export { VB_H };
