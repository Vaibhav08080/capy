/**
 * BREAK — a short rest after a focus session (Pomodoro style).
 * Mochi floats, you stretch. When the break ends: start another round, or call it a day.
 * Breaks never pay oranges; they're just good for you.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { MiniOnsen } from '@/components/island/MiniOnsen';
import { PushButton } from '@/components/PushButton';
import { formatClock } from '@/lib/dates';
import { feedback } from '@/lib/feedback';
import { playSound } from '@/lib/sound';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

const TIPS = ['Stand up and stretch. Reach for the sky.', 'Sip some water. The spring insists.', 'Look at something far away for a bit.', 'Roll your shoulders. Slowly. Like a capybara.', 'Close your eyes for ten breaths.'];

export default function BreakScreen() {
  const insets = useSafeAreaInsets();
  const breakMinutes = useGameStore((s) => s.breakMinutes);
  const last = useGameStore((s) => s.sessions[s.sessions.length - 1]);
  const [endsAt] = useState(() => Date.now() + breakMinutes * 60_000);
  const [left, setLeft] = useState(breakMinutes * 60);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  const doneRef = useRef(false);

  useEffect(() => {
    const t = setInterval(() => {
      const s = Math.max(0, Math.round((endsAt - Date.now()) / 1000));
      setLeft(s);
      if (s === 0 && !doneRef.current) {
        doneRef.current = true;
        playSound('chime');
        feedback.success();
      }
    }, 500);
    return () => clearInterval(t);
  }, [endsAt]);

  const over = left === 0;
  const again = () => {
    const minutes = Math.max(5, last?.minutes ?? 25);
    useGameStore.getState().startSession({ intention: last?.intention ?? '', mode: 'timer', minutes, strict: last?.strict ?? false });
    router.replace('/session');
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg }]}>
      <AppText variant="caption" color={colors.tealDark} center>
        {over ? 'BREAK OVER' : 'BREAK TIME'}
      </AppText>
      <View style={styles.center}>
        <View style={{ alignItems: 'center', justifyContent: 'center', width: 230, height: 200 }}>
          <View style={styles.disc} />
          <MiniOnsen mood={over ? 'happy' : 'cozy'} />
        </View>
        <AppText style={styles.clock}>{formatClock(left)}</AppText>
        <Animated.View entering={FadeIn.duration(600)}>
          <AppText color={colors.textMuted} center style={{ maxWidth: 280 }}>
            {over ? 'That was a good little rest. Another round?' : tip}
          </AppText>
        </Animated.View>
      </View>
      {over ? (
        <View style={{ gap: space.sm }}>
          <PushButton label={`Another ${Math.max(5, last?.minutes ?? 25)} minutes`} icon="play" onPress={again} />
          <PushButton label="I'm done for now" variant="cream" onPress={() => router.dismissTo('/')} />
        </View>
      ) : (
        <PushButton label="Skip the break" variant="cream" onPress={() => router.dismissTo('/')} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: space.margin },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  disc: { position: 'absolute', width: 210, height: 210, borderRadius: radius.full, backgroundColor: colors.tealSoft },
  clock: { fontFamily: fonts.roundBold, fontSize: 52, lineHeight: 60, color: colors.text, fontVariant: ['tabular-nums'] },
});
