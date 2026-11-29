/**
 * <Mochi> — the living capybara.
 *
 *  mood       resting face (neutral, sleepy, cozy…)
 *  reactions  mochiReact('happy') from anywhere → a short, soft animation
 *  idle life  slow breathing, blinks, a bobbing orange, and every ~15s a little
 *             idle act: yawn, look around, hum a tune, blow bubbles, balance the orange
 *  playful    tap = pet (hearts + purr) · tap 4× fast = the orange falls off (oops!)
 *             long-press while soaking = he sinks and blows bubbles
 *  gaze       mochiLook(x) → his eyes follow where you tapped
 *
 * Motion uses slow sine easing and soft springs so everything feels calm, and runs on
 * the UI thread (Reanimated). Respects "Reduce motion".
 */
import { memo, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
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

import { feedback } from '@/lib/feedback';
import { playSound } from '@/lib/sound';
import { useMochiBus, type Reaction } from '@/store/mochiBus';
import { FURS, MochiArt, MochiEyes, OrangeHat, type Accessory, type Eyes, type FurColors, type Mouth } from './MochiArt';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import { Particles, type ParticleKind } from './Particles';

export type Mood = 'neutral' | 'happy' | 'sleepy' | 'asleep' | 'cozy' | 'curious' | 'thinking' | 'proud' | 'sad';
type Act = 'yawn' | 'lookAround' | 'hum' | 'bubbles' | 'balance' | 'oops' | 'oopsShy' | 'sink' | 'bird';
type Face = { eyes: Eyes; mouth: Mouth; brows?: 'none' | 'worried' | 'up'; blush?: number };

const MOOD_FACE: Record<Mood, Face> = {
  neutral: { eyes: 'calm', mouth: 'smile' },
  happy: { eyes: 'happy', mouth: 'grin' },
  sleepy: { eyes: 'closed', mouth: 'flat' },
  asleep: { eyes: 'closed', mouth: 'flat', blush: 0.4 },
  cozy: { eyes: 'closed', mouth: 'smile', blush: 0.7 },
  curious: { eyes: 'look', mouth: 'smile' },
  thinking: { eyes: 'look', mouth: 'flat' },
  proud: { eyes: 'happy', mouth: 'grin', blush: 0.85 },
  sad: { eyes: 'sad', mouth: 'frown', brows: 'worried' },
};

const REACTION_FACE: Record<Reaction, Face> = {
  happy: { eyes: 'happy', mouth: 'open', blush: 0.75 },
  excited: { eyes: 'sparkle', mouth: 'open', brows: 'up', blush: 0.8 },
  loved: { eyes: 'happy', mouth: 'grin', blush: 0.95 },
  sad: { eyes: 'sad', mouth: 'frown', brows: 'worried' },
  surprised: { eyes: 'wide', mouth: 'o', brows: 'up' },
  proud: { eyes: 'happy', mouth: 'grin', blush: 0.9 },
};

const ACT_FACE: Record<Act, Face> = {
  yawn: { eyes: 'closed', mouth: 'o' },
  lookAround: { eyes: 'open', mouth: 'smile' },
  hum: { eyes: 'closed', mouth: 'smile', blush: 0.75 },
  bubbles: { eyes: 'closed', mouth: 'o', blush: 0.6 },
  balance: { eyes: 'look', mouth: 'flat', brows: 'up' },
  oops: { eyes: 'wide', mouth: 'o', brows: 'up' },
  oopsShy: { eyes: 'happy', mouth: 'grin', blush: 1 },
  sink: { eyes: 'closed', mouth: 'o', blush: 0.6 },
  bird: { eyes: 'look', mouth: 'smile', blush: 0.7 },
};

const REACTION_PARTICLES: Partial<Record<Reaction, ParticleKind>> = { happy: 'sparkle', excited: 'sparkle', loved: 'heart', proud: 'sparkle' };

// soft motion presets
const SOFT = { damping: 14, stiffness: 110, mass: 1 };
const BOUNCY = { damping: 9, stiffness: 120, mass: 1 };
const sine = Easing.inOut(Easing.sin);
const glide = Easing.bezier(0.33, 0, 0.2, 1);

type Props = {
  size: number;
  mood?: Mood;
  accessory?: Accessory;
  colors?: FurColors;
  soaking?: boolean;
  showOrange?: boolean;
  /** Respond to mochiReact()/mochiLook() (only the main Mochi on screen should). */
  listen?: boolean;
  /** Do little idle acts every now and then. */
  idle?: boolean;
  /** Tap to pet, multi-tap and long-press goofs. */
  pettable?: boolean;
  onPet?: () => void;
  /** No animation at all (thumbnails). */
  still?: boolean;
  /** Flat shadow, no blush (friend reveal). */
  silhouette?: boolean;
};

export const Mochi = memo(function Mochi({
  size,
  mood = 'neutral',
  accessory = 'none',
  colors = FURS.mochi,
  soaking = false,
  showOrange = true,
  listen = false,
  idle = false,
  pettable = false,
  onPet,
  still = false,
  silhouette = false,
}: Props) {
  const reduceMotion = useReducedMotion();
  const animate = !still && !reduceMotion;

  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [act, setAct] = useState<Act | null>(null);
  const [burst, setBurst] = useState<{ kind: ParticleKind; id: number } | null>(null);

  const breathe = useSharedValue(0);
  const hop = useSharedValue(0);
  const tilt = useSharedValue(0);
  const squash = useSharedValue(1);
  const sink = useSharedValue(0);
  const orangeBob = useSharedValue(0);
  const orangeTilt = useSharedValue(0);
  const orangeFall = useSharedValue(0);
  const bird = useSharedValue(0); // 0 away · 1 sitting on Pip · 2 flown off
  // eyes run on the UI thread: blinking/looking never re-renders the SVG
  const blink = useSharedValue(1);
  const gazeX = useSharedValue(0);
  const setGaze = (x: number) => {
    gazeX.value = withTiming(x, { duration: 420, easing: glide });
  };

  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const later = (fn: () => void, ms: number) => timers.current.push(setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // ── idle: slow breathing + bobbing orange ──
  useEffect(() => {
    if (!animate) return;
    breathe.value = withRepeat(withTiming(1, { duration: 2400, easing: sine }), -1, true);
    orangeBob.value = withRepeat(withTiming(1, { duration: 1900, easing: sine }), -1, true);
    return () => {
      cancelAnimation(breathe);
      cancelAnimation(orangeBob);
    };
  }, [animate, breathe, orangeBob]);

  const face: Face = act ? ACT_FACE[act] : reaction ? REACTION_FACE[reaction] : MOOD_FACE[mood];
  const eyesOpen = face.eyes === 'open' || face.eyes === 'look' || face.eyes === 'calm';

  // ── idle: slow, soft blinks (sometimes a double blink) — pure UI-thread animation ──
  useEffect(() => {
    if (!animate || !eyesOpen) return;
    let t: ReturnType<typeof setTimeout>;
    const once = withSequence(withTiming(0.08, { duration: 90, easing: sine }), withTiming(1, { duration: 140, easing: sine }));
    const schedule = () => {
      t = setTimeout(() => {
        blink.value = Math.random() < 0.25 ? withSequence(once, withDelay(80, once)) : once;
        schedule();
      }, 2800 + Math.random() * 3800);
    };
    schedule();
    return () => clearTimeout(t);
  }, [animate, eyesOpen, blink]);

  // when his expression changes, do a quick soft blink so the new face "arrives" instead of snapping
  const lastEyes = useRef(face.eyes);
  useEffect(() => {
    if (!animate || lastEyes.current === face.eyes) return;
    lastEyes.current = face.eyes;
    blink.value = 0.15;
    blink.value = withTiming(1, { duration: 220, easing: sine });
  }, [face.eyes, animate, blink]);

  // ── reactions ──
  const play = (r: Reaction) => {
    setAct(null);
    setReaction(r);
    const particle = REACTION_PARTICLES[r];
    if (particle) setBurst({ kind: particle, id: Date.now() });
    if (animate) {
      switch (r) {
        case 'happy':
          tilt.value = withSequence(withTiming(-5, { duration: 220, easing: sine }), withTiming(5, { duration: 300, easing: sine }), withTiming(-3, { duration: 280, easing: sine }), withSpring(0, SOFT));
          hop.value = withSequence(withTiming(-9, { duration: 240, easing: glide }), withSpring(0, BOUNCY));
          break;
        case 'excited':
          hop.value = withSequence(withTiming(-22, { duration: 280, easing: glide }), withSpring(0, BOUNCY), withDelay(80, withTiming(-12, { duration: 220, easing: glide })), withSpring(0, BOUNCY));
          squash.value = withSequence(withDelay(300, withTiming(0.92, { duration: 120 })), withSpring(1, BOUNCY));
          break;
        case 'loved':
          squash.value = withSequence(withTiming(0.93, { duration: 200, easing: sine }), withSpring(1, BOUNCY));
          tilt.value = withSequence(withTiming(4, { duration: 320, easing: sine }), withSpring(0, SOFT));
          break;
        case 'sad':
          squash.value = withSequence(withTiming(0.96, { duration: 500, easing: sine }), withDelay(1300, withSpring(1, SOFT)));
          hop.value = withSequence(withTiming(4, { duration: 500, easing: sine }), withDelay(1300, withSpring(0, SOFT)));
          break;
        case 'surprised':
          hop.value = withSequence(withTiming(-10, { duration: 160, easing: glide }), withSpring(0, BOUNCY));
          squash.value = withSequence(withTiming(1.05, { duration: 160 }), withSpring(1, SOFT));
          break;
        case 'proud':
          squash.value = withSequence(withTiming(1.06, { duration: 360, easing: sine }), withDelay(500, withSpring(1, SOFT)));
          break;
      }
    }
    later(() => setReaction(null), r === 'sad' ? 2200 : 1700);
  };

  // ── idle acts ──
  const doAct = (a: Act) => {
    if (!animate) return;
    setAct(a);
    switch (a) {
      case 'yawn':
        squash.value = withSequence(withTiming(1.05, { duration: 700, easing: sine }), withTiming(1, { duration: 700, easing: sine }));
        later(() => setAct(null), 1500);
        break;
      case 'lookAround':
        setGaze(-1);
        later(() => setGaze(1), 900);
        later(() => {
          setGaze(0);
          setAct(null);
        }, 1800);
        break;
      case 'hum':
        setBurst({ kind: 'note', id: Date.now() });
        tilt.value = withSequence(withTiming(-3, { duration: 600, easing: sine }), withTiming(3, { duration: 800, easing: sine }), withTiming(-2, { duration: 700, easing: sine }), withSpring(0, SOFT));
        later(() => setAct(null), 2400);
        break;
      case 'bubbles':
        setBurst({ kind: 'bubble', id: Date.now() });
        later(() => setAct(null), 1600);
        break;
      case 'balance':
        orangeTilt.value = withSequence(withTiming(-16, { duration: 400, easing: sine }), withTiming(14, { duration: 500, easing: sine }), withTiming(-8, { duration: 400, easing: sine }), withSpring(0, SOFT));
        tilt.value = withSequence(withTiming(4, { duration: 400, easing: sine }), withTiming(-4, { duration: 500, easing: sine }), withSpring(0, SOFT));
        later(() => setAct(null), 1700);
        break;
      case 'bird':
        // a little bird lands on Pip, sits a moment, then flies off
        bird.value = 0;
        bird.value = withSequence(withTiming(1, { duration: 1100, easing: glide }), withDelay(2600, withTiming(2, { duration: 1000, easing: Easing.in(Easing.quad) })), withTiming(0, { duration: 0 }));
        setGaze(0.6);
        later(() => setGaze(0), 1400);
        later(() => setAct(null), 4800);
        break;
      default:
        break;
    }
  };

  // every 13–22s, maybe do something cute
  useEffect(() => {
    if (!idle || !animate || mood === 'asleep' || mood === 'sad') return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      t = setTimeout(() => {
        const options: Act[] = mood === 'sleepy' ? ['yawn', 'bubbles'] : soaking ? ['yawn', 'lookAround', 'hum', 'bubbles', 'balance', 'bird'] : ['yawn', 'lookAround', 'hum', 'balance'];
        doAct(options[Math.floor(Math.random() * options.length)]);
        loop();
      }, 13000 + Math.random() * 9000);
    };
    loop();
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idle, animate, mood, soaking]);

  // ── goofs ──
  const taps = useRef<number[]>([]);
  const oops = () => {
    setReaction(null);
    setAct('oops');
    playSound('pop');
    orangeFall.value = withSequence(withTiming(1, { duration: 650, easing: Easing.in(Easing.quad) }), withDelay(1100, withTiming(0, { duration: 650, easing: Easing.out(Easing.back(1.6)) })));
    hop.value = withSequence(withTiming(-8, { duration: 140 }), withSpring(0, BOUNCY));
    later(() => setAct('oopsShy'), 700);
    later(() => setAct(null), 2600);
  };
  const sinkDown = () => {
    if (!soaking || !animate) return;
    setAct('sink');
    playSound('bubbles');
    setBurst({ kind: 'bubble', id: Date.now() });
    sink.value = withSequence(withTiming(1, { duration: 700, easing: sine }), withDelay(1300, withSpring(0, BOUNCY)));
    later(() => play('happy'), 2100);
  };
  const onPress = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 1400), now];
    if (taps.current.length >= 4 && showOrange) {
      taps.current = [];
      oops();
      return;
    }
    feedback.tap();
    if (taps.current.length === 1) playSound('purr');
    play('loved');
    onPet?.();
  };

  // ── listen to the global bus ──
  // only listeners subscribe, so other Mochis don't re-render on every reaction
  const busId = useMochiBus((s) => (listen ? s.id : 0));
  const lookId = useMochiBus((s) => (listen ? s.lookId : 0));
  const seen = useRef({ busId, lookId });
  useEffect(() => {
    if (!listen || busId === seen.current.busId) return;
    seen.current.busId = busId;
    const r = useMochiBus.getState().reaction;
    if (r) play(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busId, listen]);
  useEffect(() => {
    if (!listen || lookId === seen.current.lookId) return;
    seen.current.lookId = lookId;
    setGaze(useMochiBus.getState().look);
    later(() => setGaze(0), 1600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookId, listen]);

  // ── styles ──
  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: hop.value + sink.value * size * 0.22 },
      { rotate: `${tilt.value}deg` },
      { scaleX: (2 - squash.value) * (1 + breathe.value * 0.01) },
      { scaleY: squash.value * (1 + breathe.value * 0.02) },
    ],
  }));
  const orangeStyle = useAnimatedStyle(() => {
    const f = orangeFall.value;
    return {
      transform: [
        { translateY: hop.value * 1.1 + sink.value * size * 0.22 - orangeBob.value * 2 + size * (0.62 * f * f - 0.22 * f) },
        { translateX: f * size * 0.3 },
        { rotate: `${tilt.value * 1.5 + orangeTilt.value + (orangeBob.value - 0.5) * 5 + f * 300}deg` },
      ],
    };
  });

  const birdSize = size * 0.16;
  const birdStyle = useAnimatedStyle(() => {
    const b = bird.value;
    const flyIn = Math.min(1, b);
    const flyOut = Math.max(0, b - 1);
    return {
      opacity: b > 0.01 && b < 1.99 ? 1 : 0,
      transform: [
        { translateX: (1 - flyIn) * size * 0.7 - flyOut * size * 0.9 },
        { translateY: -(1 - flyIn) * size * 0.35 - flyOut * size * 0.4 + hop.value + sink.value * size * 0.22 - orangeBob.value * 2 },
        { scaleX: b > 1 ? -1 : 1 },
      ],
    };
  });
  const eyes: Eyes = face.eyes;
  // accessories that sit over the eyes need the eyes drawn inside the main SVG
  const eyesOnTop = !silhouette && accessory !== 'ninja' && accessory !== 'glasses' && accessory !== 'helmet';
  const eyesStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (gazeX.value * 4 * size) / 200 }, { scaleY: blink.value }],
  }));
  const orangeSize = size * 0.24;
  const hasOrange = showOrange && accessory !== 'chef' && accessory !== 'nightcap' && accessory !== 'helmet';

  const content = (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: 'bottom' }, bodyStyle]}>
        <MochiArt size={size} eyes={eyes} mouth={face.mouth} brows={face.brows} blush={silhouette || face.eyes === 'sad' ? 0 : face.blush} accessory={accessory} colors={colors} soaking={soaking} noEyes={eyesOnTop || silhouette} />
        {eyesOnTop && (
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { transformOrigin: '50% 33%' }, eyesStyle]}>
            <MochiEyes size={size} eyes={eyes} />
          </Animated.View>
        )}
      </Animated.View>
      {hasOrange && (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: size / 2 - orangeSize / 2, top: size * 0.215 - orangeSize * 0.92 }, orangeStyle]}>
          <OrangeHat size={orangeSize} />
        </Animated.View>
      )}
      {hasOrange && (
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: size / 2 - birdSize / 2, top: size * 0.215 - orangeSize * 0.92 - birdSize * 0.72 }, birdStyle]}>
          <Svg width={birdSize} height={birdSize} viewBox="0 0 20 20">
            <Ellipse cx={9} cy={12} rx={6.5} ry={5} fill="#8EC9F0" stroke="#5E3D22" strokeWidth={1.3} />
            <Circle cx={14} cy={8} r={3.6} fill="#8EC9F0" stroke="#5E3D22" strokeWidth={1.3} />
            <Path d="M17.2 8 L20 9 L17.2 10 Z" fill="#FFB020" />
            <Circle cx={14.6} cy={7.4} r={0.8} fill="#2A1E17" />
            <Path d="M4 11 C6 9 9 9 10 12" fill="none" stroke="#5E3D22" strokeWidth={1.1} />
            <Path d="M8 17 L8 19 M11 17 L11 19" stroke="#FF9F43" strokeWidth={1.2} />
          </Svg>
        </Animated.View>
      )}
      {(mood === 'sleepy' || mood === 'asleep') && !reaction && !act && animate && <Particles kind="z" size={size} loop />}
      {burst && <Particles key={burst.id} kind={burst.kind} size={size} />}
    </View>
  );

  if (!pettable) return content;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Pet your capybara" accessibilityHint="Tap to pet. Long press to see what happens." onPress={onPress} onLongPress={sinkDown} delayLongPress={450}>
      {content}
    </Pressable>
  );
});
