/**
 * STATS — "Mochi's Journey": streaks, focus time, a habit heatmap and per-habit consistency.
 * Everything is computed from the store with useMemo (cheap, and only when data changes).
 */
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';

import { AppText } from '@/components/AppText';
import { Screen } from '@/components/Screen';
import { Card, IconBubble, Pill, ProgressBar, SegmentedControl } from '@/components/ui';
import { images } from '@/data/images';
import { addDays, dayCount, fromDayKey, monthName, todayKey, toDayKey, weekdayIndex, WEEKDAY_LETTERS } from '@/lib/dates';
import { habitStreak, isHabitDue } from '@/lib/progress';
import { useLevel, useStreaks } from '@/store/selectors';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, space } from '@/theme';

type Range = 'week' | 'month' | 'all';
const HEAT = [colors.creamMid, '#FFD9AE', '#FFB873', colors.orange, colors.brownDark];

export default function StatsScreen() {
  const [range, setRange] = useState<Range>('month');
  const { habits, completions, sessions, capyName } = useGameStore(
    useShallow((s) => ({ habits: s.habits, completions: s.completions, sessions: s.sessions, capyName: s.capyName })),
  );
  const level = useLevel();
  const streaks = useStreaks();
  const today = todayKey();

  // ── focus totals for the chosen range ──
  const focus = useMemo(() => {
    const from = range === 'week' ? addDays(today, -6) : range === 'month' ? addDays(today, -29) : '0000-00-00';
    const done = sessions.filter((s) => s.completed && s.day >= from);
    const minutes = done.reduce((sum, s) => sum + s.minutes, 0);
    return { count: done.length, hours: minutes / 60, avg: done.length ? minutes / done.length : 0 };
  }, [sessions, range, today]);

  // ── month heatmap: share of due habits completed each day ──
  const heatmap = useMemo(() => {
    const now = new Date();
    const first = toDayKey(new Date(now.getFullYear(), now.getMonth(), 1));
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const cells = Array.from({ length: daysInMonth }, (_, i) => {
      const day = addDays(first, i);
      const due = habits.filter((h) => isHabitDue(h, day, completions));
      const done = due.filter((h) => completions[day]?.includes(h.id)).length;
      const ratio = due.length ? done / due.length : 0;
      return { day, date: i + 1, future: day > today, level: done === 0 ? 0 : Math.ceil(ratio * 4) };
    });
    const logged = cells.filter((c) => c.level > 0).length;
    const pastDays = cells.filter((c) => !c.future).length;
    return { cells, offset: weekdayIndex(first), logged, consistency: pastDays ? Math.round((logged / pastDays) * 100) : 0 };
  }, [habits, completions, today]);

  // ── focus minutes for the last 7 days ──
  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const values = days.map((d) => sessions.filter((s) => s.completed && s.day === d).reduce((sum, s) => sum + s.minutes, 0));
    return { days, values, max: Math.max(30, ...values), avg: Math.round(values.reduce((a, b) => a + b, 0) / 7) };
  }, [sessions, today]);

  // ── per-habit consistency over the last 30 days ──
  const consistency = useMemo(
    () =>
      habits.map((h) => {
        let due = 0;
        let done = 0;
        for (let i = 0; i < 30; i++) {
          const day = addDays(today, -i);
          if (!isHabitDue(h, day, completions)) continue;
          due++;
          if (completions[day]?.includes(h.id)) done++;
        }
        return { habit: h, due, done, pct: due ? Math.round((done / due) * 100) : 0, streak: habitStreak(h, completions) };
      }),
    [habits, completions, today],
  );

  return (
    <Screen>
      <AppText variant="headlineLg" style={{ marginTop: space.sm }}>
        {capyName}'s Journey 📊
      </AppText>
      <AppText variant="bodyMd" color={colors.textMuted} style={{ marginBottom: space.md }}>
        Your mindful growth & focus milestones
      </AppText>

      <SegmentedControl<Range>
        value={range}
        onChange={setRange}
        options={[
          { value: 'week', label: 'This Week' },
          { value: 'month', label: 'This Month' },
          { value: 'all', label: 'All Time' },
        ]}
      />

      {/* level card */}
      <Card style={styles.levelCard}>
        <View>
          <Image source={images.capyOnsen} style={styles.avatar} contentFit="cover" />
          <View style={styles.lvBadge}>
            <AppText variant="labelSm" color={colors.white}>
              Lv. {level.level}
            </AppText>
          </View>
        </View>
        <View style={{ flex: 1, gap: 4 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <AppText variant="labelSm" color={colors.brownDark}>
              SANCTUARY KEEPER
            </AppText>
            <AppText variant="labelSm">
              {level.xpIntoLevel} / {level.xpForNext} XP
            </AppText>
          </View>
          <AppText variant="headlineSm">Cozy Hot Spring Hermit</AppText>
          <ProgressBar value={level.progress} color={colors.brown} />
          <AppText variant="bodySm" color={colors.textMuted}>
            🎋 {level.xpForNext - level.xpIntoLevel} XP until Level {level.level + 1}
          </AppText>
        </View>
      </Card>

      {/* stat grid */}
      <View style={styles.grid}>
        <StatTile emoji="🔥" tag={streaks.current > 0 ? 'Active!' : 'Start today'} value={dayCount(streaks.current)} label="Current Streak" />
        <StatTile emoji="🏆" tag="Personal record" value={dayCount(streaks.best)} label="Best Streak" />
        <StatTile emoji="⏱️" tag={`${focus.count} sessions`} value={`${focus.hours.toFixed(1)} hrs`} label="Total Focus Time" />
        <StatTile emoji="🍊" tag="per session" value={`${focus.avg.toFixed(1)} m`} label="Avg Session" />
      </View>

      {/* heatmap */}
      <Card style={{ marginTop: space.md, gap: 10 }}>
        <View style={styles.rowBetween}>
          <AppText variant="headlineSm">🗓️ Habit Heatmap • {monthName(new Date())}</AppText>
          <Pill label={`${heatmap.consistency}% Consistency`} bg={colors.orangeSoft} color={colors.brownDark} />
        </View>
        <View style={styles.heatRow}>
          {WEEKDAY_LETTERS.map((l, i) => (
            <AppText key={i} variant="labelSm" color={colors.textMuted} style={styles.heatHead}>
              {l}
            </AppText>
          ))}
        </View>
        <View style={styles.heatGrid}>
          {Array.from({ length: heatmap.offset }, (_, i) => (
            <View key={`pad-${i}`} style={styles.heatCell} />
          ))}
          {heatmap.cells.map((c) => (
            <View
              key={c.day}
              style={[
                styles.heatCell,
                { backgroundColor: c.future ? colors.creamLow : HEAT[c.level] },
                c.day === today && { borderWidth: 2, borderColor: colors.brownDark },
              ]}
            >
              <AppText variant="labelSm" color={c.level >= 3 ? colors.white : c.future ? colors.border : colors.text}>
                {c.date}
              </AppText>
            </View>
          ))}
        </View>
        <View style={styles.rowBetween}>
          <AppText variant="bodySm" color={colors.textMuted}>
            {heatmap.logged} days logged 🎉
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
            <AppText variant="labelSm" color={colors.textMuted}>
              Less
            </AppText>
            {HEAT.map((c) => (
              <View key={c} style={[styles.legend, { backgroundColor: c }]} />
            ))}
            <AppText variant="labelSm" color={colors.textMuted}>
              More
            </AppText>
          </View>
        </View>
      </Card>

      {/* weekly focus bars */}
      <Card style={{ marginTop: space.md }}>
        <View style={styles.rowBetween}>
          <View>
            <AppText variant="headlineSm">Weekly Focus Time</AppText>
            <AppText variant="bodySm" color={colors.textMuted}>
              Daily avg: <AppText variant="labelMd" color={colors.orangeDark}>{week.avg} min</AppText>
            </AppText>
          </View>
          <Pill label="Target: 30m" bg={colors.tealSoft} color={colors.tealDark} />
        </View>
        <View style={styles.bars}>
          {week.days.map((d, i) => {
            const v = week.values[i];
            const isToday = d === today;
            return (
              <View key={d} style={styles.barCol}>
                {v > 0 && (
                  <AppText variant="labelSm" color={colors.textMuted}>
                    {v}m
                  </AppText>
                )}
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.bar,
                      { height: `${(v / week.max) * 100}%`, backgroundColor: isToday ? colors.orange : colors.teal },
                    ]}
                  />
                </View>
                <AppText variant="labelSm" color={isToday ? colors.text : colors.textMuted}>
                  {fromDayKey(d).toLocaleDateString('en-US', { weekday: 'short' })}
                </AppText>
              </View>
            );
          })}
        </View>
      </Card>

      {/* habit consistency */}
      <View style={[styles.rowBetween, { marginTop: space.lg, marginBottom: space.sm }]}>
        <AppText variant="headlineSm">✅ Habit Consistency</AppText>
        <Pill label={`${habits.length} active habits`} bg={colors.creamMid} />
      </View>
      {consistency.map(({ habit, due, done, pct, streak }) => (
        <Card key={habit.id} style={styles.habitRow}>
          <IconBubble emoji={habit.emoji} bg={habit.tint} size={42} />
          <View style={{ flex: 1, gap: 6 }}>
            <View style={styles.rowBetween}>
              <AppText variant="labelLg" numberOfLines={1} style={{ flex: 1 }}>
                {habit.name}
              </AppText>
              <AppText variant="headlineSm" color={colors.brownDark}>
                {pct}%
              </AppText>
            </View>
            <View style={styles.rowBetween}>
              <AppText variant="bodySm" color={colors.textMuted}>
                {done}/{due} days (30d)
              </AppText>
              {streak > 0 && <Pill label={`${streak}d streak`} bg={colors.tealSoft} color={colors.tealDark} />}
            </View>
            <ProgressBar value={pct / 100} color={pct >= 80 ? colors.green : colors.orange} height={8} />
          </View>
        </Card>
      ))}

      <View style={styles.wisdom}>
        <IconBubble emoji="🍊" bg={colors.orange} size={46} />
        <View style={{ flex: 1 }}>
          <AppText variant="labelLg" color={colors.brownDark}>
            Capy Wisdom
          </AppText>
          <AppText variant="bodySm" color={colors.textMuted}>
            Small daily ripples make giant warm hot springs. You've finished{' '}
            {sessions.filter((s) => s.completed).length} focus sessions so far — keep soaking in stillness.
          </AppText>
        </View>
      </View>
    </Screen>
  );
}

function StatTile({ emoji, tag, value, label }: { emoji: string; tag: string; value: string; label: string }) {
  return (
    <Card style={styles.tile}>
      <View style={styles.rowBetween}>
        <AppText style={{ fontSize: 20, lineHeight: 26 }}>{emoji}</AppText>
        <Pill label={tag} bg={colors.creamMid} />
      </View>
      <AppText variant="headlineLg">{value}</AppText>
      <AppText variant="bodySm" color={colors.textMuted}>
        {label}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  levelCard: { flexDirection: 'row', gap: 14, alignItems: 'center', marginTop: space.md },
  avatar: { width: 64, height: 64, borderRadius: 32 },
  lvBadge: {
    position: 'absolute',
    bottom: -4,
    alignSelf: 'center',
    backgroundColor: colors.brownDark,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12, marginTop: space.md },
  tile: { width: '48.3%', gap: 4, padding: 14 },
  heatRow: { flexDirection: 'row' },
  heatHead: { width: `${100 / 7}%`, textAlign: 'center' },
  heatGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  heatCell: {
    width: `${100 / 7 - 1.4}%`,
    aspectRatio: 1,
    margin: '0.7%',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: { width: 10, height: 10, borderRadius: 3 },
  bars: { flexDirection: 'row', height: 150, marginTop: space.md, gap: 6 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  barTrack: { width: '70%', flex: 1, maxHeight: 100, justifyContent: 'flex-end', backgroundColor: colors.creamLow, borderRadius: 8, overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 8 },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginBottom: 10 },
  wisdom: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.creamMid, borderRadius: radius.lg, padding: 14, marginTop: space.md },
});
