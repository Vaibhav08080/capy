/**
 * HABIT STATS — one habit up close: calendar, streaks, totals, how often you've done it.
 * Opened from the habit's long-press menu or from Journey.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { HabitArt } from '@/components/HabitArt';
import { Heatmap } from '@/components/Heatmap';
import { IconButton, ProgressBar } from '@/components/ui';
import { addDays, daysBetween, todayKey, type DayKey } from '@/lib/dates';
import { consistency, describeRepeat, habitStreak, isHabitDue } from '@/lib/progress';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, space } from '@/theme';

export default function HabitStats() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const habit = useGameStore((s) => s.habits.find((h) => h.id === id));
  const completions = useGameStore((s) => s.completions);
  const skips = useGameStore((s) => s.skips);

  const stats = useMemo(() => {
    if (!habit) return null;
    const doneDays = Object.keys(completions).filter((d) => completions[d].includes(habit.id)).sort();
    const doneSet = new Set(doneDays);
    // best run of consecutive *due* days done (rest/skip days don't break it)
    let best = 0;
    let run = 0;
    const today = todayKey();
    const since = habit.createdOn ?? doneDays[0] ?? today;
    const span = Math.min(400, Math.max(0, daysBetween(since, today)));
    for (let i = span; i >= 0; i--) {
      const d = addDays(today, -i);
      if (doneSet.has(d)) run++;
      else if (isHabitDue(habit, d) && !(skips[d] ?? []).includes(habit.id) && d !== today) run = 0;
      best = Math.max(best, run);
    }
    const thisMonth = doneDays.filter((d) => d.slice(0, 7) === today.slice(0, 7)).length;
    return {
      total: doneDays.length,
      thisMonth,
      first: doneDays[0] as DayKey | undefined,
      streak: habitStreak(habit, completions, skips),
      best,
      c30: consistency(habit, completions, 30),
      c90: consistency(habit, completions, 90),
      doneSet,
    };
  }, [habit, completions, skips]);

  if (!habit || !stats) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + space.lg, alignItems: 'center' }]}>
        <AppText>Hm. That habit floated away.</AppText>
      </View>
    );
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.xxl, paddingHorizontal: space.margin }}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Back" bg={colors.creamMid} onPress={() => router.back()} />
      </View>

      <View style={styles.hero}>
        <HabitArt name={habit.name} emoji={habit.emoji} tint={habit.tint} size={96} />
        <AppText variant="title" center>
          {habit.name}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {describeRepeat(habit)}
          {habit.reminder ? ` · reminder ${String(habit.reminder.hour).padStart(2, '0')}:${String(habit.reminder.minute).padStart(2, '0')}` : ''}
        </AppText>
      </View>

      <View style={styles.grid}>
        <Stat value={`${stats.streak.count}${stats.streak.unit === 'week' ? 'w' : ''}`} label="current streak" />
        <Stat value={stats.best} label="best streak" />
        <Stat value={stats.total} label="times done" />
        <Stat value={stats.thisMonth} label="this month" />
      </View>

      <View style={styles.card}>
        <AppText variant="label" style={{ marginBottom: 10 }}>
          Your calendar
        </AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingRight: 4 }}>
          <Heatmap weeks={20} level={(d) => (stats.doneSet.has(d) ? 1 : (skips[d] ?? []).includes(habit.id) ? 0.15 : 0)} />
        </ScrollView>
      </View>

      <View style={styles.card}>
        <AppText variant="label">How often you show up for it</AppText>
        <Row label="Last 30 days" value={stats.c30} />
        <Row label="Last 90 days" value={stats.c90} />
        <AppText variant="caption" color={colors.textMuted} style={{ marginTop: 6 }}>
          {stats.c30 >= 0.8
            ? 'Mochi says: "That\'s basically a ritual now."'
            : stats.c30 >= 0.5
              ? 'Mochi says: "More days than not. That\'s how springs warm up."'
              : 'Mochi says: "Even a tiny version counts. One sip. One page."'}
        </AppText>
        {stats.first && (
          <AppText variant="caption" color={colors.textSoft} style={{ marginTop: 6 }}>
            First done on {stats.first}
          </AppText>
        )}
      </View>
    </ScrollView>
  );
}

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption" color={colors.textMuted}>
        {label}
      </AppText>
    </View>
  );
}

function Row({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
      <AppText variant="bodySm" style={{ width: 96 }}>
        {label}
      </AppText>
      <View style={{ flex: 1 }}>
        <ProgressBar value={value} color={colors.green} height={8} />
      </View>
      <AppText variant="label" style={{ width: 44, textAlign: 'right' }}>
        {Math.round(value * 100)}%
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', height: 56, alignItems: 'center' },
  hero: { alignItems: 'center', gap: 6, marginBottom: space.lg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: space.md },
  stat: { width: '47.5%', padding: space.md, borderRadius: radius.lg, backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.border },
  card: { padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.border, marginBottom: space.md },
});
