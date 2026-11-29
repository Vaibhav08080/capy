/**
 * HABITS — today's rituals grouped by time of day. Tap a past day in the week strip
 * to fix check-ins you forgot (something the Monke app can't do 😉).
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { HabitCard } from '@/components/HabitCard';
import { PushButton } from '@/components/PushButton';
import { Screen } from '@/components/Screen';
import { showToast } from '@/components/Toast';
import { Card, IconBubble, Pill, ProgressBar } from '@/components/ui';
import { TIME_OF_DAY_SECTIONS } from '@/data/habitPresets';
import { dayCount, fromDayKey, formatLongDate, todayKey, weekOf, WEEKDAY_LETTERS, type DayKey } from '@/lib/dates';
import { describeRepeat, habitStreak, isHabitDue } from '@/lib/progress';
import { useDayProgress, useLevel, useStreaks } from '@/store/selectors';
import type { Habit } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, radius, space } from '@/theme';

const WHISPERS = [
  'Little drops fill the yuzu onsen. Be gentle with your pace today.',
  'Slow is still forward. Capy believes in you.',
  'One small ritual is better than a perfect plan.',
  'Rest is part of the routine, too.',
];

export default function HabitsScreen() {
  const today = todayKey();
  const [selectedDay, setSelectedDay] = useState<DayKey>(today);
  const [toDelete, setToDelete] = useState<Habit | null>(null);

  const completions = useGameStore((s) => s.completions);
  const habits = useGameStore((s) => s.habits);
  const capyName = useGameStore((s) => s.capyName);
  const toggleHabit = useGameStore((s) => s.toggleHabit);
  const deleteHabit = useGameStore((s) => s.deleteHabit);
  const level = useLevel();
  const streaks = useStreaks();
  const progress = useDayProgress(selectedDay);

  const isToday = selectedDay === today;
  const week = weekOf(today);
  const whisper = WHISPERS[fromDayKey(selectedDay).getDate() % WHISPERS.length];

  // useCallback keeps the function identity stable so memo'd HabitCards don't re-render
  const onToggle = useCallback(
    (habitId: string) => {
      const nowDone = toggleHabit(habitId, selectedDay);
      if (nowDone) showToast(`+10 🍊  ${capyName} is proud!`);
    },
    [toggleHabit, selectedDay, capyName],
  );

  const streakById = useMemo(
    () => Object.fromEntries(habits.map((h) => [h.id, habitStreak(h, completions)])),
    [habits, completions],
  );

  return (
    <Screen>
      {/* level / streak / xp strip */}
      <View style={styles.topStrip}>
        <Pill label={`Lv.${level.level} Capy Meadow`} bg={colors.creamMid} style={styles.stripPill} />
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pill label={`🔥 ${dayCount(streaks.current)}`} bg={colors.creamMid} style={styles.stripPill} />
          <Pill label={`✨ ${level.xpIntoLevel} XP`} bg={colors.creamMid} style={styles.stripPill} />
        </View>
      </View>

      {/* title + progress */}
      <View style={styles.titleRow}>
        <View>
          <AppText variant="labelMd" color={colors.brownDark}>
            RITUALS & RHYTHM
          </AppText>
          <AppText variant="displayLg">{isToday ? 'Today' : 'Catch up'}</AppText>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <AppText variant="labelMd">{formatLongDate(selectedDay)}</AppText>
          <AppText variant="headlineSm" color={colors.orangeDark}>
            {progress.doneCount} of {progress.total} Done
          </AppText>
        </View>
      </View>
      <ProgressBar value={progress.total ? progress.doneCount / progress.total : 0} color={colors.tealDark} />

      {/* week strip */}
      <Card style={styles.week}>
        {week.map((day, i) => {
          const selected = day === selectedDay;
          const future = day > today;
          const dueIds = habits.filter((h) => isHabitDue(h, day, completions)).map((h) => h.id);
          const allDone = dueIds.length > 0 && dueIds.every((id) => completions[day]?.includes(id));
          return (
            <Pressable
              key={day}
              disabled={future}
              onPress={() => setSelectedDay(day)}
              style={[styles.dayCell, selected && styles.dayCellSelected]}
            >
              <AppText variant="labelSm" color={selected ? colors.white : colors.textMuted}>
                {WEEKDAY_LETTERS[i]}
              </AppText>
              <AppText variant="headlineSm" color={selected ? colors.white : future ? colors.border : colors.text}>
                {fromDayKey(day).getDate()}
              </AppText>
              {allDone ? (
                <MaterialCommunityIcons name="check-circle" size={14} color={selected ? colors.white : colors.tealDark} />
              ) : (
                <View style={[styles.dayDot, { backgroundColor: selected ? colors.white : colors.sandDeep }]} />
              )}
            </Pressable>
          );
        })}
      </Card>

      {/* sections */}
      {TIME_OF_DAY_SECTIONS.map((section) => {
        const list = progress.due.filter((h) => h.timeOfDay === section.key);
        if (list.length === 0) return null;
        const doneHere = list.filter((h) => progress.doneIds.includes(h.id)).length;
        return (
          <View key={section.key}>
            <View style={styles.sectionHeader}>
              <AppText variant="headlineMd">
                {section.icon} {section.title}
              </AppText>
              <Pill label={`${doneHere} / ${list.length} Done`} bg={colors.creamMid} />
            </View>
            {list.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                done={progress.doneIds.includes(habit.id)}
                repeatLabel={describeRepeat(habit)}
                streak={streakById[habit.id] ?? 0}
                onToggle={onToggle}
                onLongPress={setToDelete}
              />
            ))}
          </View>
        );
      })}

      {progress.total === 0 && (
        <Card style={{ alignItems: 'center', marginTop: space.lg, gap: 6 }}>
          <AppText style={{ fontSize: 40, lineHeight: 50 }}>🌱</AppText>
          <AppText variant="headlineSm">No rituals for this day</AppText>
          <AppText variant="bodyMd" color={colors.textMuted} center>
            Plant your first habit and {capyName} will cheer you on.
          </AppText>
        </Card>
      )}

      {/* whisper */}
      <View style={styles.whisper}>
        <IconBubble emoji="🛁" bg={colors.white} size={48} />
        <View style={{ flex: 1 }}>
          <AppText variant="labelLg" color={colors.brownDark}>
            {capyName}'s Whisper
          </AppText>
          <AppText variant="bodySm" color={colors.textMuted} style={{ fontStyle: 'italic' }}>
            "{whisper}"
          </AppText>
        </View>
      </View>

      <AppText variant="bodySm" color={colors.textSoft} center style={{ marginTop: space.md }}>
        Tip: long-press a habit to delete it
      </AppText>

      <View style={styles.newButton}>
        <PushButton label="New Habit" icon="plus" height={50} onPress={() => router.push('/add-habit')} />
      </View>

      <ConfirmSheet
        visible={!!toDelete}
        title={`Delete "${toDelete?.name}"?`}
        message="Its check-ins will be removed too. This can't be undone."
        confirmLabel="Delete habit"
        cancelLabel="Keep it"
        tone="danger"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) deleteHabit(toDelete.id);
          setToDelete(null);
          showToast('Habit removed');
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  topStrip: { flexDirection: 'row', justifyContent: 'space-between', marginTop: space.sm },
  stripPill: { paddingHorizontal: 10, paddingVertical: 6 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: space.lg, marginBottom: space.sm },
  week: { flexDirection: 'row', justifyContent: 'space-between', padding: 8, marginTop: space.md },
  dayCell: { alignItems: 'center', gap: 2, paddingVertical: 8, width: 42, borderRadius: radius.md },
  dayCellSelected: { backgroundColor: colors.orange, borderBottomWidth: 3, borderBottomColor: colors.orangeDark },
  dayDot: { width: 5, height: 5, borderRadius: 3, marginVertical: 4.5 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: space.lg, marginBottom: space.sm },
  whisper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.creamMid,
    borderRadius: radius.lg,
    padding: 14,
    marginTop: space.lg,
  },
  newButton: { alignSelf: 'flex-end', width: 180, marginTop: space.lg, ...cardShadow },
});
