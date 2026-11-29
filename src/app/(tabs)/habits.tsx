/**
 * HABITS — today's list grouped by time of day. Browse earlier weeks; fix check-ins up to 2 days back.
 * Long-press a habit for Edit / Skip / Delete.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionSheet } from '@/components/ActionSheet';
import { AppText } from '@/components/AppText';
import { HabitRow } from '@/components/HabitRow';
import { ReorderList } from '@/components/ReorderList';
import { TodoList } from '@/components/TodoList';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { TopBar } from '@/components/TopBar';
import { IconButton, ProgressRing, Segmented } from '@/components/ui';
import { TIME_OF_DAY_SECTIONS } from '@/data/habitPresets';
import { addDays, formatLongDate, fromDayKey, weekOf, WEEKDAY_LETTERS, type DayKey } from '@/lib/dates';
import { BACKFILL_DAYS, describeRepeat, habitStreak, isHabitOpen, weeklyCount } from '@/lib/progress';
import { useHabitToggle } from '@/lib/useHabitToggle';
import { useDayHabits } from '@/store/selectors';
import type { Habit } from '@/store/types';
import { useToday } from '@/store/clock';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, space, TAB_BAR_SPACE } from '@/theme';

export default function HabitsScreen() {
  const insets = useSafeAreaInsets();
  const today = useToday();
  const [day, setDay] = useState<DayKey>(today);
  const [weekAnchor, setWeekAnchor] = useState<DayKey>(today);
  const [mode, setMode] = useState<'habits' | 'todo'>('habits');
  const [reordering, setReordering] = useState(false);
  const openTodos = useGameStore((s) => s.todos.filter((t) => !t.done).length);
  // when midnight passes, follow along if you were looking at "today"
  const prevToday = useRef(today);
  useEffect(() => {
    if (prevToday.current === today) return;
    if (day === prevToday.current) setDay(today);
    setWeekAnchor(today);
    prevToday.current = today;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today]);
  const [menuFor, setMenuFor] = useState<Habit | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Habit | null>(null);

  const habits = useGameStore((s) => s.habits);
  const completions = useGameStore((s) => s.completions);
  const skips = useGameStore((s) => s.skips);
  const { toggleSkip, deleteHabit } = useGameStore.getState();
  const dayHabits = useDayHabits(day);
  const toggle = useHabitToggle(day);

  const week = weekOf(weekAnchor);
  const isToday = day === today;
  const editableDay = day >= addDays(today, -BACKFILL_DAYS);

  // progress ring for each day of the visible week
  const weekProgress = useMemo(
    () =>
      week.map((d) => {
        const open = habits.filter((h) => isHabitOpen(h, d, completions) && !skips[d]?.includes(h.id));
        const done = open.filter((h) => completions[d]?.includes(h.id)).length;
        return open.length ? done / open.length : 0;
      }),
    [week, habits, completions, skips],
  );

  const metaFor = (h: Habit) => {
    if (h.repeat.type === 'perWeek') return `${weeklyCount(h, day, completions)}/${h.repeat.timesPerWeek} this week`;
    const st = habitStreak(h, completions, skips);
    return `${describeRepeat(h)}${st.count > 1 ? ` · ♨ ${st.count}` : ''}`;
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top, paddingBottom: TAB_BAR_SPACE + insets.bottom, paddingHorizontal: space.margin }} showsVerticalScrollIndicator={false}>
        <TopBar title="Habits" />
        <View style={{ marginTop: 4 }}>
          <Segmented<'habits' | 'todo'>
            value={mode}
            onChange={(m) => {
              setMode(m);
              setReordering(false);
            }}
            options={[
              { value: 'habits', label: 'Habits' },
              { value: 'todo', label: openTodos ? `To-do · ${openTodos}` : 'To-do' },
            ]}
          />
        </View>

        {mode === 'todo' ? (
          <TodoList />
        ) : reordering ? (
          <>
            <View style={[styles.dayHeader, { marginTop: space.lg }]}>
              <View style={{ flex: 1 }}>
                <AppText variant="headline">Reorder habits</AppText>
                <AppText variant="caption" color={colors.textSoft}>
                  Drag the handle up or down
                </AppText>
              </View>
              <IconButton icon="check" label="Done" bg={colors.orange} color={colors.onOrange} onPress={() => setReordering(false)} />
            </View>
            <ReorderList habits={habits} onChange={(ids) => useGameStore.getState().reorderHabits(ids)} />
          </>
        ) : (
        <>

        {/* week strip */}
        <View style={styles.weekRow}>
          <IconButton icon="chevron-left" label="Previous week" size={32} bg="transparent" onPress={() => setWeekAnchor(addDays(weekAnchor, -7))} />
          {week.map((d, i) => {
            const selected = d === day;
            const future = d > today;
            return (
              <Pressable
                key={d}
                disabled={future}
                onPress={() => setDay(d)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={formatLongDate(d)}
                style={[styles.day, selected && styles.daySelected]}
              >
                <AppText variant="caption" color={selected ? colors.text : colors.textSoft}>
                  {WEEKDAY_LETTERS[i]}
                </AppText>
                <ProgressRing value={future ? 0 : weekProgress[i]} size={30} stroke={3.5} color={colors.green}>
                  <AppText variant="caption" color={future ? colors.border : colors.text}>
                    {fromDayKey(d).getDate()}
                  </AppText>
                </ProgressRing>
              </Pressable>
            );
          })}
          <IconButton
            icon="chevron-right"
            label="Next week"
            size={32}
            bg="transparent"
            color={weekOf(weekAnchor)[6] >= today ? colors.border : colors.text}
            onPress={() => weekOf(weekAnchor)[6] < today && setWeekAnchor(addDays(weekAnchor, 7))}
          />
        </View>

        <View style={styles.dayHeader}>
          <View>
            <AppText variant="headline">{isToday ? 'Today' : formatLongDate(day)}</AppText>
            {!isToday && (
              <AppText variant="caption" color={colors.textSoft}>
                {editableDay ? 'You can still fill this one in.' : 'Too far back to change. I only remember 2 days.'}
              </AppText>
            )}
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {habits.length > 1 && <IconButton icon="swap-vertical" label="Reorder habits" bg={colors.creamMid} onPress={() => setReordering(true)} />}
            <IconButton icon="plus" label="Add habit" bg={colors.orange} color={colors.onOrange} onPress={() => router.push('/habit-editor')} />
          </View>
        </View>

        {habits.length === 0 ? (
          <View style={styles.empty}>
            <MaterialCommunityIcons name="sprout" size={36} color={colors.green} />
            <AppText variant="headline">Plant your first habit</AppText>
            <AppText variant="bodySm" color={colors.textMuted} center>
              Small and kind beats big and scary. Two minutes counts.
            </AppText>
            <PushButton label="Add a habit" icon="plus" onPress={() => router.push('/habit-editor')} style={{ marginTop: space.md, alignSelf: 'stretch' }} />
          </View>
        ) : dayHabits.open.length === 0 ? (
          <AppText variant="bodySm" color={colors.textMuted} center style={{ marginTop: space.xl }}>
            Nothing scheduled for this day.
          </AppText>
        ) : (
          TIME_OF_DAY_SECTIONS.map((section) => {
            const list = dayHabits.open.filter((h) => h.timeOfDay === section.key);
            if (!list.length) return null;
            return (
              <View key={section.key} style={{ marginTop: space.lg }}>
                <AppText variant="label" color={colors.textMuted} style={{ marginBottom: 4 }}>
                  {section.title}
                </AppText>
                <View style={styles.group}>
                  {list.map((h, i) => (
                    <HabitRow
                      key={h.id}
                      habit={h}
                      done={dayHabits.doneIds.includes(h.id)}
                      skipped={dayHabits.skipIds.includes(h.id)}
                      meta={metaFor(h)}
                      onToggle={toggle}
                      onLongPress={setMenuFor}
                      last={i === list.length - 1}
                    />
                  ))}
                </View>
              </View>
            );
          })
        )}
        </>
        )}
      </ScrollView>

      <ActionSheet
        visible={!!menuFor}
        title={menuFor?.name ?? ''}
        onClose={() => setMenuFor(null)}
        actions={
          menuFor
            ? [
                { label: 'See stats', icon: 'chart-box-outline', onPress: () => router.push({ pathname: '/habit-stats', params: { id: menuFor.id } }) },
                { label: 'Edit habit', icon: 'pencil-outline', onPress: () => router.push({ pathname: '/habit-editor', params: { id: menuFor.id } }) },
                {
                  label: skips[day]?.includes(menuFor.id) ? 'Not resting after all' : 'Rest day (streak stays safe)',
                  icon: 'debug-step-over',
                  onPress: () => {
                    toggleSkip(menuFor.id, day);
                    showToast('Okay. Rest is part of it too.');
                  },
                },
                { label: 'Delete habit', icon: 'trash-can-outline', tone: 'danger', onPress: () => setConfirmDelete(menuFor) },
              ]
            : []
        }
      />
      <ActionSheet
        visible={!!confirmDelete}
        title={`Delete "${confirmDelete?.name}"?`}
        message="Its history goes too. This can't be undone."
        onClose={() => setConfirmDelete(null)}
        actions={[
          {
            label: 'Delete',
            icon: 'trash-can-outline',
            tone: 'danger',
            onPress: () => {
              if (confirmDelete) deleteHabit(confirmDelete.id);
              showToast('Let it go. Gently.');
            },
          },
          { label: 'Keep it', icon: 'close', onPress: () => {} },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  weekRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.md },
  day: { alignItems: 'center', gap: 4, paddingVertical: 6, flex: 1, maxWidth: 40, minWidth: 0, borderRadius: radius.sm },
  daySelected: { backgroundColor: colors.creamMid },
  dayHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.lg },
  group: { backgroundColor: colors.cream, borderRadius: radius.lg, paddingHorizontal: space.lg },
  empty: { alignItems: 'center', gap: 6, marginTop: space.xxl, paddingHorizontal: space.lg },
});
