/**
 * ISLAND (home) — the island, today's progress and a shortcut into focus.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { IslandScene } from '@/components/IslandScene';
import { PushButton } from '@/components/PushButton';
import { Screen } from '@/components/Screen';
import { Card, IconBubble, ProgressBar, ProgressRing } from '@/components/ui';
import { FRIENDS } from '@/data/friends';
import { dayCount, partOfDay } from '@/lib/dates';
import { useDayProgress, useLevel, useStreaks } from '@/store/selectors';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, radius, space } from '@/theme';

/** Capy's mood depends on how much of today is done. */
function moodFor(done: number, total: number) {
  if (total === 0) return { line: 'is relaxing in the onsen', word: 'Chill', emoji: '😌' };
  const ratio = done / total;
  if (ratio === 0) return { line: 'is waiting for you', word: 'Hopeful', emoji: '🥺' };
  if (ratio < 0.5) return { line: 'is getting cozy', word: 'Curious', emoji: '🙂' };
  if (ratio < 1) return { line: 'is feeling peaceful', word: 'Peaceful', emoji: '😊' };
  return { line: 'is beaming with joy', word: 'Delighted', emoji: '🥰' };
}

const SKY_LINE = {
  morning: 'Calm morning tide • warm breeze',
  afternoon: 'Sunny afternoon • gentle waves',
  night: 'Starry night • lanterns glowing',
};

export default function IslandHome() {
  const capyName = useGameStore((s) => s.capyName);
  const placed = useGameStore((s) => s.placed);
  const friendCount = useGameStore((s) => Object.keys(s.friends).length);
  const level = useLevel();
  const streaks = useStreaks();
  const today = useDayProgress();
  const mood = moodFor(today.doneCount, today.total);
  const nextUp = today.due.filter((h) => !today.doneIds.includes(h.id)).slice(0, 2);

  return (
    <Screen>
      {/* ── Teal lagoon panel with the island ── */}
      <View style={styles.lagoon}>
        <View style={styles.hud}>
          <View style={styles.hudPill}>
            <View style={styles.levelBadge}>
              <AppText variant="labelSm" color={colors.white}>
                Lv.{level.level}
              </AppText>
            </View>
            <View style={{ width: 64, gap: 3 }}>
              <AppText variant="labelSm">
                {level.xpIntoLevel}/{level.xpForNext} ⭐
              </AppText>
              <ProgressBar value={level.progress} color={colors.tealDark} height={6} />
            </View>
          </View>
          <View style={styles.hudPill}>
            <AppText style={{ fontSize: 16 }}>🔥</AppText>
            <AppText variant="labelMd">{dayCount(streaks.current)}</AppText>
          </View>
          <Pressable style={styles.hudPill} onPress={() => router.push('/friends')}>
            <AppText style={{ fontSize: 16 }}>🦫</AppText>
            <AppText variant="labelMd">
              {friendCount}/{FRIENDS.length}
            </AppText>
          </Pressable>
        </View>

        <View style={styles.weather}>
          <MaterialCommunityIcons name="weather-windy" size={14} color={colors.tealDark} />
          <AppText variant="labelSm" color={colors.text}>
            {SKY_LINE[partOfDay()]}
          </AppText>
        </View>

        <View style={styles.islandWrap}>
          <IslandScene placed={placed}>
            <MoodBubble text={`${mood.emoji} ${capyName} ${mood.line}`} />
          </IslandScene>
        </View>

        {/* Today's rituals card */}
        <Card style={styles.ritualCard}>
          <View style={styles.rowBetween}>
            <AppText variant="labelSm" color={colors.brownDark}>
              DAILY SANCTUARY
            </AppText>
            <AppText variant="labelSm" color={colors.textMuted}>
              {today.doneCount === today.total && today.total > 0 ? 'All done! 🎉' : 'Leveling up'}
            </AppText>
          </View>
          <Pressable style={styles.ritualRow} onPress={() => router.navigate('/habits')}>
            <ProgressRing value={today.total ? today.doneCount / today.total : 0} size={52} stroke={5}>
              <AppText variant="labelLg">
                {today.doneCount}/{today.total}
              </AppText>
            </ProgressRing>
            <View style={{ flex: 1 }}>
              <AppText variant="headlineSm">Today's Rituals</AppText>
              <AppText variant="bodySm" color={colors.textMuted} numberOfLines={1}>
                {nextUp.length ? nextUp.map((h) => h.name).join(' • ') : 'Nothing left — time to soak 🛁'}
              </AppText>
            </View>
          </Pressable>
          <PushButton
            label="Soak & Focus"
            icon="timer-outline"
            height={50}
            onPress={() => router.navigate('/focus')}
            trailing={
              <View style={styles.xpBadge}>
                <AppText variant="labelSm" color={colors.white}>
                  +50 XP
                </AppText>
              </View>
            }
          />
        </Card>

        <Pressable style={styles.decor} onPress={() => router.push('/edit-island')}>
          <MaterialCommunityIcons name="palette-outline" size={24} color={colors.white} />
          <AppText variant="labelSm" color={colors.white}>
            DECOR
          </AppText>
        </Pressable>
      </View>

      {/* ── Bottom stat cards ── */}
      <View style={styles.statsRow}>
        <Pressable style={{ flex: 1 }} onPress={() => router.push('/friends')}>
          <Card style={styles.statCard}>
            <IconBubble icon="paw" bg={colors.creamMid} size={40} />
            <View>
              <AppText variant="labelSm" color={colors.textMuted}>
                CAPY FRIENDS
              </AppText>
              <AppText variant="headlineSm">
                {friendCount} / {FRIENDS.length}
              </AppText>
            </View>
          </Card>
        </Pressable>
        <Card style={[styles.statCard, { flex: 1 }]}>
          <IconBubble emoji={mood.emoji} bg={colors.creamMid} size={40} />
          <View>
            <AppText variant="labelSm" color={colors.textMuted}>
              {capyName.toUpperCase()} MOOD
            </AppText>
            <AppText variant="headlineSm">{mood.word}</AppText>
          </View>
        </Card>
      </View>
    </Screen>
  );
}

/** Speech bubble over the hot spring that gently floats. */
function MoodBubble({ text }: { text: string }) {
  const float = useSharedValue(0);
  useEffect(() => {
    float.value = withRepeat(
      withSequence(
        withTiming(-4, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
        withTiming(0, { duration: 1600, easing: Easing.inOut(Easing.sin) }),
      ),
      -1,
    );
  }, [float]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));

  return (
    <Animated.View style={[styles.bubble, style]} pointerEvents="none">
      <AppText variant="labelMd" numberOfLines={1}>
        {text} ✨
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  lagoon: {
    marginTop: space.sm,
    backgroundColor: '#7FD3CF',
    borderRadius: radius.xl,
    overflow: 'hidden',
    paddingBottom: space.md,
  },
  hud: { flexDirection: 'row', gap: 8, padding: 12, paddingBottom: 6, zIndex: 2 },
  hudPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,251,243,0.92)',
    borderRadius: radius.full,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  levelBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.brownDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weather: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginLeft: 12,
    backgroundColor: 'rgba(255,251,243,0.85)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
    zIndex: 2,
  },
  islandWrap: { marginTop: -60, marginBottom: -70 },
  bubble: {
    position: 'absolute',
    top: '44%',
    alignSelf: 'center',
    backgroundColor: colors.cream,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    maxWidth: '86%',
    ...cardShadow,
  },
  ritualCard: { marginHorizontal: 12, gap: 12, padding: 16 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  ritualRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  xpBadge: { backgroundColor: 'rgba(255,255,255,0.28)', borderRadius: radius.full, paddingHorizontal: 8, paddingVertical: 2 },
  decor: {
    position: 'absolute',
    right: 14,
    top: 64,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.brownDark,
    borderBottomWidth: 3,
    borderBottomColor: colors.brownDeep,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  statsRow: { flexDirection: 'row', gap: 12, marginTop: space.md },
  statCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
});
