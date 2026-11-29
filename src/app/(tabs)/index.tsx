/**
 * ISLAND (home) — the living island + one "Today" sheet + one button.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { useFx } from '@/components/fx/rewardFx';
import { HabitRow } from '@/components/HabitRow';
import { IslandScene, ISLAND_ASPECT, timeOfDay } from '@/components/island/IslandScene';
import type { Mood } from '@/components/mochi/Mochi';
import { PushButton } from '@/components/PushButton';
import { SpeechBubble } from '@/components/SpeechBubble';
import { TopBar } from '@/components/TopBar';
import { ProgressRing } from '@/components/ui';
import { daysBetween, todayKey } from '@/lib/dates';
import { greeting } from '@/lib/mochiLines';
import { describeRepeat, habitStreak } from '@/lib/progress';
import { useHabitToggle } from '@/lib/useHabitToggle';
import { useDayHabits, useStreaks } from '@/store/selectors';
import { nextChapter } from '@/data/story';
import { storyProgress, useGameStore } from '@/store/useGameStore';
import { colors, radius, space, TAB_BAR_SPACE } from '@/theme';

export default function IslandHome() {
  const { width: screenW } = useWindowDimensions();
  const width = Math.min(screenW, 520);
  const insets = useSafeAreaInsets();

  const capyName = useGameStore((s) => s.capyName);
  const placed = useGameStore((s) => s.placed);
  const friends = useGameStore((s) => s.friends);
  const completions = useGameStore((s) => s.completions);
  const skips = useGameStore((s) => s.skips);
  const hasHabits = useGameStore((s) => s.habits.length > 0);
  const petMochi = useGameStore((s) => s.petMochi);
  const stage = useGameStore((s) => s.storyStage);
  const progressNums = useGameStore(useShallow((s) => storyProgress(s)));
  const next = nextChapter(stage);
  const today = useDayHabits();
  const streaks = useStreaks();
  const toggle = useHabitToggle();
  const time = timeOfDay();

  const friendIds = useMemo(() => Object.keys(friends), [friends]);
  const allDone = today.total > 0 && today.doneCount === today.total;
  const mood: Mood = time === 'night' ? (allDone ? 'asleep' : 'sleepy') : allDone ? 'cozy' : stage === 0 ? 'thinking' : 'neutral';

  // Up to 3 habits: unfinished first
  const shown = useMemo(() => {
    const visible = today.open.filter((h) => !today.skipIds.includes(h.id));
    return [...visible].sort((a, b) => Number(today.doneIds.includes(a.id)) - Number(today.doneIds.includes(b.id))).slice(0, 3);
  }, [today]);

  // Mochi says one line when you arrive, then it fades away
  const [line, setLine] = useState<string | null>(null);
  // A chapter unlocked? Play its little cutscene once you're back on the island.
  const focused = useIsFocused();
  const pending = useGameStore((s) => s.pendingChapter);
  // Moments never stack: wait until celebrations and flying oranges are done.
  const busy = useFx((s) => s.celebration !== null || s.flights.length > 0);
  useEffect(() => {
    if (focused) useGameStore.getState().advanceStory();
  }, [progressNums, focused]);
  useEffect(() => {
    if (pending === null || !focused || busy) return;
    const t = setTimeout(() => router.push('/story'), 1800);
    return () => clearTimeout(t);
  }, [pending, focused, busy]);

  useFocusEffect(
    useCallback(() => {
      const s = useGameStore.getState();
      const lastDays = [...Object.keys(s.completions).filter((d) => s.completions[d].length), ...s.sessions.map((x) => x.day)].sort();
      const last = lastDays[lastDays.length - 1];
      setLine(
        greeting({
          name: s.capyName,
          time: timeOfDay(),
          open: today.total - today.doneCount,
          total: today.total,
          streak: streaks.current,
          daysAway: last ? daysBetween(last, todayKey()) : 0,
          hasHabits: s.habits.length > 0,
          stage: s.storyStage,
        }),
      );
      const t = setTimeout(() => setLine(null), 5000);
      return () => clearTimeout(t);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const islandH = width / ISLAND_ASPECT;

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom, alignItems: 'center' }} showsVerticalScrollIndicator={false}>
      <View style={{ width, height: islandH }}>
        <IslandScene width={width} placed={placed} friendIds={friendIds} mochiMood={mood} warmth={today.progress} time={time} stage={stage} onMochiPet={petMochi}>
          {line && <SpeechBubble text={line} left={width * 0.66} top={islandH * 0.27} maxWidth={width * 0.32} />}
        </IslandScene>
        <View style={[styles.topBar, { top: insets.top }]}>
          <TopBar light />
        </View>
        {next && (
          <Pressable accessibilityRole="button" onPress={() => router.push('/journey')} style={styles.chapter}>
            <AppText variant="caption" color={colors.orangeText}>
              CHAPTER {next.n} · {next.title.toUpperCase()}
            </AppText>
            <View style={styles.chapterRow}>
              <AppText variant="label" style={{ flexShrink: 1 }}>
                {next.goal}
              </AppText>
              <AppText variant="label" color={colors.textMuted}>
                {next.progress(progressNums).join('/')}
              </AppText>
            </View>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={() => router.push('/decorate')} style={styles.decorate}>
          <MaterialCommunityIcons name="brush-variant" size={18} color={colors.text} />
          <AppText variant="label">Decorate</AppText>
        </Pressable>
      </View>

      {/* Today sheet */}
      <View style={[styles.sheet, { width }]}>
        <View style={styles.sheetHeader}>
          <AppText variant="title">Today</AppText>
          {today.total > 0 && (
            <View style={styles.progress}>
              <ProgressRing value={today.progress} size={26} stroke={4} color={colors.green} />
              <AppText variant="label" color={colors.textMuted}>
                {today.doneCount} of {today.total}
              </AppText>
            </View>
          )}
        </View>

        {!hasHabits ? (
          <Pressable style={styles.empty} onPress={() => router.push('/habit-editor')}>
            <MaterialCommunityIcons name="sprout" size={28} color={colors.green} />
            <AppText variant="bodySm" color={colors.textMuted} center>
              Nothing growing yet. Tap to plant your first habit.
            </AppText>
          </Pressable>
        ) : allDone ? (
          <View style={styles.empty}>
            <AppText style={{ fontSize: 28, lineHeight: 34 }}>♨️</AppText>
            <AppText variant="bodySm" color={colors.textMuted} center>
              All done. {capyName} is soaking happily. Rest is part of it too.
            </AppText>
          </View>
        ) : (
          <View>
            {shown.map((h, i) => {
              const st = habitStreak(h, completions, skips);
              return (
                <HabitRow
                  key={h.id}
                  habit={h}
                  done={today.doneIds.includes(h.id)}
                  meta={`${describeRepeat(h)}${st.count > 1 ? ` · 🔥 ${st.count}${st.unit === 'week' ? 'w' : ''}` : ''}`}
                  onToggle={toggle}
                  last={i === shown.length - 1}
                />
              );
            })}
            {today.open.length > 3 && (
              <Pressable onPress={() => router.navigate('/habits')} style={styles.seeAll} accessibilityRole="link">
                <AppText variant="label" color={colors.orangeText}>
                  See all {today.open.length} habits
                </AppText>
              </Pressable>
            )}
          </View>
        )}

        <PushButton label="Start focus" icon="timer-outline" onPress={() => router.navigate('/focus')} style={{ marginTop: space.lg }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: { position: 'absolute', left: space.margin, right: space.margin },
  chapter: {
    position: 'absolute',
    left: space.margin,
    bottom: 40,
    maxWidth: '58%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: 'rgba(255,251,243,0.92)',
    gap: 2,
  },
  chapterRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  decorate: {
    position: 'absolute',
    right: space.margin,
    bottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,251,243,0.92)',
  },
  sheet: {
    marginTop: -24,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space.margin,
    paddingTop: space.lg,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sm },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  empty: { alignItems: 'center', gap: 6, paddingVertical: space.xl, paddingHorizontal: space.lg },
  seeAll: { paddingVertical: 12, alignItems: 'center' },
});
