import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { Screen } from '@/components/Screen';
import { showToast } from '@/components/Toast';
import { Card, Pill } from '@/components/ui';
import { images } from '@/data/images';
import { formatClock } from '@/lib/dates';
import { focusReward } from '@/lib/progress';
import type { ActiveSession } from '@/store/types';
import { elapsedSeconds, useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, fonts, radius, space } from '@/theme';
import { QuitWarning } from './QuitWarning';
import { TimerRing } from './TimerRing';

const SOUNDS = ['🌧️ Rain', '🌊 Onsen Waves', '🌲 Warm Woods', '🔥 Campfire'];

/** Re-renders this component once per second. Only the running screen ticks — nothing else. */
function useTick(active: boolean) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
}

/** Keep the phone screen on while a session runs (skipped on web, where it's unreliable). */
function useScreenAwake() {
  useEffect(() => {
    if (Platform.OS === 'web') return;
    activateKeepAwakeAsync('focus').catch(() => {});
    return () => {
      deactivateKeepAwake('focus').catch(() => {});
    };
  }, []);
}

export function FocusRunning({ session }: { session: ActiveSession }) {
  useScreenAwake();
  const capyName = useGameStore((s) => s.capyName);
  const { pauseSession, resumeSession, finishSession, giveUpSession } = useGameStore.getState();
  const [showQuit, setShowQuit] = useState(false);
  const [sound, setSound] = useState(SOUNDS[0]);

  const paused = session.pausedAt !== null;
  useTick(!paused);

  const isTimer = session.mode === 'timer';
  const elapsed = elapsedSeconds(session);
  const remaining = isTimer ? Math.max(0, session.plannedSeconds - elapsed) : null;
  const progress = isTimer ? elapsed / session.plannedSeconds : (elapsed % 3600) / 3600;
  const minutesSoFar = Math.max(1, Math.round(elapsed / 60));
  const reward = focusReward(isTimer ? session.plannedSeconds / 60 : minutesSoFar, session.hardcore);

  const finish = () => {
    const result = finishSession();
    if (result) router.push('/reward');
  };

  // Timer finished → go to the reward screen (once)
  const finishedRef = useRef(false);
  useEffect(() => {
    if (isTimer && remaining === 0 && !finishedRef.current) {
      finishedRef.current = true;
      finish();
    }
  });

  // Hardcore: leaving the app ends the session
  useEffect(() => {
    if (!session.hardcore) return;
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'background') {
        useGameStore.getState().giveUpSession();
        showToast(`💔 You left the app — ${capyName}'s session ended`);
      }
    });
    return () => sub.remove();
  }, [session.hardcore, capyName]);

  return (
    <Screen>
      <View style={styles.topRow}>
        <View style={styles.intention}>
          <View style={styles.liveDot} />
          <AppText variant="labelLg" numberOfLines={1} style={{ flex: 1 }}>
            {session.intention}
          </AppText>
          <Pill
            label={isTimer ? `Deep Work • ${session.plannedSeconds / 60}m` : 'Stopwatch'}
            bg={colors.creamMid}
          />
        </View>
        {session.hardcore && <Pill label="🔥 1.5x" bg={colors.brownDark} color={colors.white} style={{ paddingVertical: 8 }} />}
      </View>

      <View style={styles.artCard}>
        <Image source={images.capyOnsen} style={styles.art} contentFit="cover" />
        <View style={styles.artLabel}>
          <AppText variant="labelMd" color={colors.brownDark}>
            🍊 {capyName} is {paused ? 'waiting for you' : 'soaking peacefully'} •
          </AppText>
        </View>
      </View>

      <TimerRing progress={progress}>
        <AppText style={styles.clock}>{formatClock(remaining ?? elapsed)}</AppText>
        <AppText variant="labelMd" color={colors.textMuted}>
          {paused ? 'PAUSED' : isTimer ? 'MINUTES LEFT' : 'MINUTES FOCUSED'}
        </AppText>
        <View style={styles.rewardPill}>
          <AppText variant="labelMd">+{reward.oranges} 🍊 on finish</AppText>
        </View>
      </TimerRing>

      <View style={{ gap: 10, marginTop: space.lg }}>
        {isTimer ? (
          <PushButton
            label={paused ? 'Resume Focus' : 'Pause Focus'}
            icon={paused ? 'play' : 'pause'}
            variant={paused ? 'teal' : 'orange'}
            onPress={paused ? resumeSession : pauseSession}
          />
        ) : (
          <PushButton label="Finish Session" icon="check" variant="teal" onPress={finish} disabled={elapsed < 60} />
        )}
        <Pressable style={styles.giveUp} onPress={() => setShowQuit(true)}>
          <MaterialCommunityIcons name="flag-outline" size={16} color={colors.textMuted} />
          <AppText variant="labelLg" color={colors.textMuted}>
            Give up early
          </AppText>
        </Pressable>
      </View>

      <Card style={{ marginTop: space.md, gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <AppText variant="headlineSm">🎧 Ambient Sounds</AppText>
          <AppText variant="labelSm" color={colors.tealDark}>
            COMING SOON
          </AppText>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {SOUNDS.map((s) => (
            <Pressable key={s} onPress={() => setSound(s)} style={[styles.sound, s === sound && styles.soundOn]}>
              <AppText variant="labelLg" color={s === sound ? colors.white : colors.text}>
                {s}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>
      </Card>

      <QuitWarning
        visible={showQuit}
        capyName={capyName}
        potentialOranges={reward.oranges}
        elapsedSec={elapsed}
        remainingSec={remaining}
        onKeepGoing={() => setShowQuit(false)}
        onGiveUp={() => {
          setShowQuit(false);
          giveUpSession();
          showToast(`${capyName} will wait for next time 🥺`);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: space.sm },
  intention: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.cream,
    borderRadius: radius.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...cardShadow,
  },
  liveDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.orange },
  artCard: { marginVertical: space.lg, borderRadius: radius.xl, padding: 10, backgroundColor: colors.creamMid, ...cardShadow },
  art: { width: '100%', aspectRatio: 1.35, borderRadius: radius.lg },
  artLabel: {
    position: 'absolute',
    bottom: 20,
    alignSelf: 'center',
    backgroundColor: colors.cream,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.full,
  },
  clock: { fontFamily: fonts.black, fontSize: 46, lineHeight: 54, color: colors.text, fontVariant: ['tabular-nums'] },
  rewardPill: { backgroundColor: colors.orangeSoft, paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.full, marginTop: 8 },
  giveUp: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 8 },
  sound: { backgroundColor: colors.creamMid, paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.full },
  soundOn: { backgroundColor: colors.tealDark },
});
