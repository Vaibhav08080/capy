/**
 * The running focus session — full screen, no tab bar, nothing to distract.
 * Time is always computed from timestamps, so it stays correct if the app is closed.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { memo, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';

import { ActionSheet } from '@/components/ActionSheet';
import { AppText } from '@/components/AppText';
import { MiniOnsen } from '@/components/island/MiniOnsen';
import { PushButton } from '@/components/PushButton';
import { IconButton } from '@/components/ui';
import { formatClock } from '@/lib/dates';
import { cancelFocusDone, hideRunningSession, scheduleFocusDone } from '@/lib/reminders';
import { playSound, setRain } from '@/lib/sound';
import { mochiReact } from '@/store/mochiBus';
import type { ActiveSession } from '@/store/types';
import { elapsedSeconds, sessionIsOver, useGameStore } from '@/store/useGameStore';
import { colors, fonts, space } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** What Mochi is up to while you focus (one per session, so it doesn't flicker). */
const SOAK_LINES: ((name: string) => string)[] = [
  (n) => `${n} is soaking beside you.`,
  (n) => `${n} is being very still. Like a rock.`,
  (n) => `${n} is pretending not to watch the clock.`,
  (n) => `${n} is keeping the water warm.`,
];

export default function SessionScreen() {
  const session = useGameStore((s) => s.activeSession);
  const finished = useRef(false);
  // keep showing the last frame while the screen slides away (no blank flash)
  const last = useRef(session);
  if (session) last.current = session;

  // When the session ends: finished → reward screen, given up → back to where we came from
  useEffect(() => {
    if (session) return;
    cancelFocusDone();
    hideRunningSession();
    if (finished.current) playSound('chime');
    if (finished.current) router.replace('/reward');
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [session]);

  const shown = session ?? last.current;
  if (!shown) return <View style={{ flex: 1, backgroundColor: colors.background }} />;
  return (
    <Running
      session={shown}
      onFinish={() => {
        finished.current = true;
        useGameStore.getState().finishSession();
      }}
    />
  );
}

function Running({ session, onFinish }: { session: ActiveSession; onFinish: () => void }) {
  const insets = useSafeAreaInsets();
  const capyName = useGameStore((s) => s.capyName);
  const { pauseSession, resumeSession, giveUpSession } = useGameStore.getState();
  const [confirmEnd, setConfirmEnd] = useState(false);
  const paused = session.pausedAt !== null;
  const isTimer = session.mode === 'timer';

  // keep the screen on (native only)
  useEffect(() => {
    if (Platform.OS === 'web') return;
    activateKeepAwakeAsync('focus').catch(() => {});
    return () => {
      deactivateKeepAwake('focus').catch(() => {});
    };
  }, []);

  // Strict mode is enforced app-wide in _layout (AppLifecycle), even if you minimize this screen.

  // Stopwatch: "Finish" unlocks after one minute
  const [canFinish, setCanFinish] = useState(() => isTimer || elapsedSeconds(session) >= 60);
  useEffect(() => {
    if (canFinish || paused) return;
    const t = setTimeout(() => setCanFinish(true), Math.max(0, 60 - elapsedSeconds(session)) * 1000 + 50);
    return () => clearTimeout(t);
  }, [canFinish, paused, session]);

  const finish = onFinish;

  // soft rain while you focus (toggle in the corner)
  const ambient = useGameStore((s) => s.ambient);
  useEffect(() => {
    setRain(ambient && !paused);
    return () => setRain(false);
  }, [ambient, paused]);

  // "focus done" notification, in case you leave the app
  useEffect(() => {
    if (!isTimer) return;
    if (paused) cancelFocusDone();
    else scheduleFocusDone(session.plannedSeconds - elapsedSeconds(session), capyName);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, isTimer]);

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.lg }]}>
      <View style={styles.header}>
        <IconButton icon="chevron-down" label="Minimize" bg={colors.creamMid} onPress={() => router.back()} />
        <AppText variant="label" color={colors.textMuted} numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>
          {session.intention || 'Quiet time'}
          {session.strict ? ' · Strict' : ''}
        </AppText>
        <IconButton
          icon={ambient ? 'weather-rainy' : 'volume-off'}
          label={ambient ? 'Turn rain sound off' : 'Turn rain sound on'}
          bg={colors.creamMid}
          onPress={() => useGameStore.getState().setAmbient(!ambient)}
        />
      </View>

      <View style={styles.center}>
        <Clock session={session} onDone={finish} />
        <AppText variant="bodySm" color={colors.textMuted} center style={{ marginTop: space.lg }}>
          {paused ? 'Paused. I\'m keeping your spot warm.' : SOAK_LINES[Math.floor(session.startedAt / 1000) % SOAK_LINES.length](capyName)}
        </AppText>
      </View>

      <View style={{ gap: space.sm }}>
        {isTimer ? (
          <PushButton
            label={paused ? 'Resume' : 'Pause'}
            icon={paused ? 'play' : 'pause'}
            variant={paused ? 'orange' : 'cream'}
            onPress={() => {
              if (paused) {
                resumeSession();
                mochiReact('happy');
              } else pauseSession();
            }}
          />
        ) : (
          <PushButton label="Finish" icon="check" onPress={finish} disabled={!canFinish} />
        )}
        <Pressable style={styles.end} onPress={() => setConfirmEnd(true)} accessibilityRole="button">
          <MaterialCommunityIcons name="flag-outline" size={16} color={colors.textMuted} />
          <AppText variant="label" color={colors.textMuted}>
            End early
          </AppText>
        </Pressable>
      </View>

      <ActionSheet
        visible={confirmEnd}
        title="Stopping here?"
        message="That's okay. Your minutes still count. Oranges only wash up at the end, though."
        onClose={() => setConfirmEnd(false)}
        actions={[
          { label: 'A bit longer', icon: 'play', onPress: () => mochiReact('happy') },
          {
            label: 'Stop here',
            icon: 'flag-outline',
            tone: 'danger',
            onPress: () => {
              giveUpSession();
              cancelFocusDone();
              mochiReact('loved'); // no guilt: Mochi is just glad you showed up
            },
          },
        ]}
      />
    </View>
  );
}

/** Ticks once a second; the ring tweens between seconds on the UI thread so it moves smoothly. Only this re-renders. */
const Clock = memo(function Clock({ session, onDone }: { session: ActiveSession; onDone: () => void }) {
  const [, setTick] = useState(0);
  const paused = session.pausedAt !== null;
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [paused]);

  const isTimer = session.mode === 'timer';
  const elapsed = elapsedSeconds(session);
  const remaining = isTimer ? Math.max(0, session.plannedSeconds - elapsed) : 0;
  const progress = isTimer ? Math.min(1, elapsed / session.plannedSeconds) : (elapsed % 3600) / 3600;

  const doneRef = useRef(false);
  useEffect(() => {
    if (!doneRef.current && sessionIsOver(session)) {
      doneRef.current = true;
      onDone();
    }
  });

  const size = 280;
  const stroke = 12;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  // Timer: ONE long animation to the end (silky, no per-second restarts). Stopwatch: eases each second.
  const p = useSharedValue(progress);
  useEffect(() => {
    if (!isTimer) return;
    const now = Math.min(1, elapsedSeconds(session) / session.plannedSeconds);
    cancelAnimation(p);
    p.value = now;
    if (!paused) p.value = withTiming(1, { duration: Math.max(0, session.plannedSeconds - elapsedSeconds(session)) * 1000, easing: Easing.linear });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, isTimer]);
  useEffect(() => {
    if (isTimer) return;
    p.value = withTiming(progress, { duration: 1000, easing: Easing.linear });
  }, [p, progress, isTimer]);
  const arc = useAnimatedProps(() => ({ strokeDashoffset: c * p.value }));

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.sandDeep} strokeWidth={stroke} fill="none" />
        {/* the ring depletes as time passes (linear = honest) */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.teal}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          animatedProps={arc}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.disc} />
      <View style={styles.pool}>
        <MiniOnsen mood={paused ? 'curious' : 'cozy'} steam={paused ? 0.35 : 1} />
      </View>
      <AppText style={styles.clock}>{formatClock(isTimer ? remaining : elapsed)}</AppText>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: space.margin },
  header: { flexDirection: 'row', alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  end: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12 },
  disc: { position: 'absolute', width: 250, height: 250, borderRadius: 125, backgroundColor: colors.tealSoft },
  pool: { position: 'absolute', top: 30, alignItems: 'center', transform: [{ scale: 1.18 }] },
  clock: { position: 'absolute', bottom: 40, fontFamily: fonts.roundBold, fontSize: 46, lineHeight: 54, color: colors.text, fontVariant: ['tabular-nums'] },
});
