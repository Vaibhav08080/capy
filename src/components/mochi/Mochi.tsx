/**
 * <Mochi> — the living capybara.
 *
 *  - `mood`     : his resting expression (neutral, sleepy, cozy…)
 *  - reactions  : short animations triggered with mochiReact('happy') from anywhere
 *  - idle life  : breathing, random blinks, a bobbing orange
 *  - tap to pet : hearts + a happy squish (when `pettable`)
 *
 * All motion runs on the UI thread with Reanimated. Blinks/expressions are tiny
 * React state changes on a ~200px SVG, which is cheap.
 */
import * as Haptics from 'expo-haptics';
import { memo, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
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

import { useMochiBus, type Reaction } from '@/store/mochiBus';
import { FURS, MochiArt, OrangeHat, type Accessory, type Eyes, type FurColors, type Mouth } from './MochiArt';
import { Particles, type ParticleKind } from './Particles';

export type Mood = 'neutral' | 'happy' | 'sleepy' | 'asleep' | 'cozy' | 'curious' | 'thinking' | 'proud' | 'sad';

type Face = { eyes: Eyes; mouth: Mouth; brows?: 'none' | 'worried' | 'up'; blush?: number };

const MOOD_FACE: Record<Mood, Face> = {
  neutral: { eyes: 'open', mouth: 'smile' },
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

const REACTION_PARTICLES: Partial<Record<Reaction, ParticleKind>> = {
  happy: 'sparkle',
  excited: 'sparkle',
  loved: 'heart',
  proud: 'sparkle',
};

type Props = {
  size: number;
  mood?: Mood;
  accessory?: Accessory;
  colors?: FurColors;
  soaking?: boolean;
  showOrange?: boolean;
  /** Listen to mochiReact() events (only the main Mochi should). */
  listen?: boolean;
  /** Tap to pet. */
  pettable?: boolean;
  onPet?: () => void;
  /** Turn off idle animation (e.g. tiny thumbnails). */
  still?: boolean;
  /** Draw as a flat shadow (no blush) — used for the friend reveal. */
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
  pettable = false,
  onPet,
  still = false,
  silhouette = false,
}: Props) {
  const reduceMotion = useReducedMotion();
  const animate = !still && !reduceMotion;

  const [reaction, setReaction] = useState<Reaction | null>(null);
  const [blinking, setBlinking] = useState(false);
  const [burst, setBurst] = useState<{ kind: ParticleKind; id: number } | null>(null);

  // Shared values driving the body transform
  const breathe = useSharedValue(0);
  const hop = useSharedValue(0);
  const tilt = useSharedValue(0);
  const squash = useSharedValue(1);
  const orangeBob = useSharedValue(0);

  // ── Idle: breathing + bobbing orange ──
  useEffect(() => {
    if (!animate) return;
    breathe.value = withRepeat(withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }), -1, true);
    orangeBob.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => {
      cancelAnimation(breathe);
      cancelAnimation(orangeBob);
    };
  }, [animate, breathe, orangeBob]);

  // ── Idle: random blinks (only when the eyes are open) ──
  const face = reaction ? REACTION_FACE[reaction] : MOOD_FACE[mood];
  const eyesOpen = face.eyes === 'open' || face.eyes === 'look';
  useEffect(() => {
    if (!animate || !eyesOpen) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        setBlinking(true);
        timer = setTimeout(() => {
          setBlinking(false);
          schedule();
        }, 130);
      }, 2500 + Math.random() * 3500);
    };
    schedule();
    return () => clearTimeout(timer);
  }, [animate, eyesOpen]);

  // ── Play a reaction ──
  const reactionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const play = (r: Reaction) => {
    setReaction(r);
    const particle = REACTION_PARTICLES[r];
    if (particle) setBurst({ kind: particle, id: Date.now() });

    if (animate) {
      const spring = { damping: 9, stiffness: 260 };
      switch (r) {
        case 'happy':
          tilt.value = withSequence(withTiming(-7, { duration: 90 }), withTiming(7, { duration: 120 }), withTiming(-5, { duration: 110 }), withTiming(4, { duration: 100 }), withSpring(0, spring));
          hop.value = withSequence(withTiming(-10, { duration: 140 }), withSpring(0, spring));
          break;
        case 'excited':
          hop.value = withSequence(withTiming(-26, { duration: 180, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 160, easing: Easing.in(Easing.quad) }), withTiming(-18, { duration: 160 }), withSpring(0, spring));
          squash.value = withSequence(withDelay(320, withTiming(0.88, { duration: 70 })), withSpring(1, spring), withDelay(160, withTiming(0.92, { duration: 70 })), withSpring(1, spring));
          break;
        case 'loved':
          squash.value = withSequence(withTiming(0.9, { duration: 120 }), withSpring(1, { damping: 6, stiffness: 200 }));
          tilt.value = withSequence(withTiming(4, { duration: 200 }), withSpring(0, spring));
          break;
        case 'sad':
          squash.value = withSequence(withTiming(0.95, { duration: 300 }), withDelay(1200, withSpring(1, spring)));
          hop.value = withSequence(withTiming(4, { duration: 300 }), withDelay(1200, withSpring(0, spring)));
          break;
        case 'surprised':
          hop.value = withSequence(withTiming(-12, { duration: 100 }), withSpring(0, spring));
          squash.value = withSequence(withTiming(1.06, { duration: 100 }), withSpring(1, spring));
          break;
        case 'proud':
          squash.value = withSequence(withTiming(1.07, { duration: 220 }), withDelay(400, withSpring(1, spring)));
          break;
      }
    }

    clearTimeout(reactionTimer.current);
    reactionTimer.current = setTimeout(() => setReaction(null), r === 'sad' ? 2000 : 1400);
  };
  useEffect(() => () => clearTimeout(reactionTimer.current), []);

  // Listen to the global bus
  const busId = useMochiBus((s) => s.id);
  const lastBusId = useRef(busId);
  useEffect(() => {
    if (!listen || busId === lastBusId.current) return;
    lastBusId.current = busId;
    const r = useMochiBus.getState().reaction;
    if (r) play(r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busId, listen]);

  const bodyStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: hop.value },
      { rotate: `${tilt.value}deg` },
      { scaleX: (2 - squash.value) * (1 + breathe.value * 0.012) },
      { scaleY: squash.value * (1 + breathe.value * 0.025) },
    ],
  }));
  const orangeStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value * 1.15 - orangeBob.value * 2.5 }, { rotate: `${tilt.value * 1.6 + (orangeBob.value - 0.5) * 6}deg` }],
  }));

  const eyes: Eyes = blinking && eyesOpen ? 'closed' : face.eyes;
  const orangeSize = size * 0.24;

  const content = (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: 'bottom' }, bodyStyle]}>
        <MochiArt
          size={size}
          eyes={eyes}
          mouth={face.mouth}
          brows={face.brows}
          blush={silhouette ? 0 : face.blush}
          accessory={accessory}
          colors={colors}
          soaking={soaking}
        />
      </Animated.View>
      {showOrange && accessory !== 'chef' && accessory !== 'nightcap' && accessory !== 'helmet' && (
        <Animated.View
          pointerEvents="none"
          style={[{ position: 'absolute', left: size / 2 - orangeSize / 2, top: size * 0.215 - orangeSize * 0.92 }, orangeStyle]}
        >
          <OrangeHat size={orangeSize} />
        </Animated.View>
      )}
      {(mood === 'sleepy' || mood === 'asleep') && !reaction && animate && <Particles kind="z" size={size} loop />}
      {burst && <Particles key={burst.id} kind={burst.kind} size={size} />}
    </View>
  );

  if (!pettable) return content;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Pet your capybara"
      onPress={() => {
        if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        play('loved');
        onPet?.();
      }}
    >
      {content}
    </Pressable>
  );
});
