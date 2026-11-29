/**
 * Add or edit a habit. Opened as a modal: /habit-editor (new) or /habit-editor?id=… (edit).
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { IconButton, SectionTitle, Segmented } from '@/components/ui';
import { HABIT_EMOJIS, HABIT_TEMPLATES, HABIT_TINTS } from '@/data/habitPresets';
import { WEEKDAY_LETTERS } from '@/lib/dates';
import { askPermission } from '@/lib/reminders';
import type { HabitRepeat, TimeOfDay } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

type Freq = 'days' | 'perWeek' | 'everyN';

export default function HabitEditor() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useGameStore((s) => s.habits.find((h) => h.id === id));
  const { addHabit, updateHabit } = useGameStore.getState();

  const [name, setName] = useState(existing?.name ?? '');
  const [emoji, setEmoji] = useState(existing?.emoji ?? '🌱');
  const [tint, setTint] = useState(existing?.tint ?? HABIT_TINTS[0]);
  const [pickEmoji, setPickEmoji] = useState(false);
  const r = existing?.repeat;
  const [freq, setFreq] = useState<Freq>(r?.type === 'perWeek' ? 'perWeek' : r?.type === 'everyN' ? 'everyN' : 'days');
  const [weekdays, setWeekdays] = useState<number[]>(r?.type === 'daily' ? r.weekdays : [0, 1, 2, 3, 4, 5, 6]);
  const [perWeek, setPerWeek] = useState(r?.type === 'perWeek' ? r.timesPerWeek : 3);
  const [everyN, setEveryN] = useState(r?.type === 'everyN' ? r.n : 2);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(existing?.timeOfDay ?? 'morning');
  const [reminderOn, setReminderOn] = useState(!!existing?.reminder);
  const [remHour, setRemHour] = useState(existing?.reminder?.hour ?? (timeOfDay === 'night' ? 21 : timeOfDay === 'afternoon' ? 14 : 8));
  const [remMin, setRemMin] = useState(existing?.reminder?.minute ?? 0);

  const canSave = name.trim().length > 0 && (freq !== 'days' || weekdays.length > 0);

  const save = () => {
    if (!canSave) return;
    const repeat: HabitRepeat =
      freq === 'days' ? { type: 'daily', weekdays } : freq === 'perWeek' ? { type: 'perWeek', timesPerWeek: perWeek } : { type: 'everyN', n: everyN };
    const data = { name: name.trim(), emoji, tint, repeat, timeOfDay, reminder: reminderOn ? { hour: remHour, minute: remMin } : null };
    if (existing) updateHabit(existing.id, data);
    else addHabit(data);
    showToast(existing ? 'Got it.' : `Planted ${data.name}. I'll keep an eye on it.`);
    router.back();
  };

  function stepTime(delta: number) {
    const total = (remHour * 60 + remMin + delta + 24 * 60) % (24 * 60);
    setRemHour(Math.floor(total / 60));
    setRemMin(total % 60);
  }

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView contentContainerStyle={{ padding: space.margin, paddingBottom: insets.bottom + space.xxl }} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <AppText variant="title">{existing ? 'Edit habit' : 'New habit'}</AppText>
          <IconButton icon="close" label="Close" bg={colors.creamMid} onPress={() => router.back()} />
        </View>

        {!existing && (
          <>
            <SectionTitle>Ideas</SectionTitle>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {HABIT_TEMPLATES.map((t) => (
                <Pressable
                  key={t.name}
                  style={styles.template}
                  onPress={() => {
                    setName(t.name);
                    setEmoji(t.emoji);
                    setTint(t.tint);
                    setTimeOfDay(t.timeOfDay);
                  }}
                >
                  <AppText variant="label">
                    {t.emoji} {t.name}
                  </AppText>
                </Pressable>
              ))}
            </ScrollView>
          </>
        )}

        <SectionTitle>Name</SectionTitle>
        <View style={styles.nameRow}>
          <Pressable accessibilityLabel="Choose icon" style={[styles.emojiBox, { backgroundColor: tint }]} onPress={() => setPickEmoji((v) => !v)}>
            <AppText style={{ fontSize: 28, lineHeight: 34 }}>{emoji}</AppText>
          </Pressable>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Drink water"
            placeholderTextColor={colors.textSoft}
            style={styles.input}
            maxLength={40}
            autoFocus={!existing}
          />
        </View>
        {pickEmoji && (
          <View style={styles.picker}>
            <View style={styles.tints}>
              {HABIT_TINTS.map((t) => (
                <Pressable key={t} accessibilityLabel="Colour" onPress={() => setTint(t)} style={[styles.tint, { backgroundColor: t }, t === tint && styles.tintOn]} />
              ))}
            </View>
            <View style={styles.emojis}>
              {HABIT_EMOJIS.map((e) => (
                <Pressable
                  key={e}
                  onPress={() => {
                    setEmoji(e);
                    setPickEmoji(false);
                  }}
                  style={[styles.emoji, e === emoji && { backgroundColor: colors.orangeSoft }]}
                >
                  <AppText style={{ fontSize: 22, lineHeight: 28 }}>{e}</AppText>
                </Pressable>
              ))}
            </View>
          </View>
        )}

        <SectionTitle>How often</SectionTitle>
        <Segmented<Freq>
          value={freq}
          onChange={setFreq}
          options={[
            { value: 'days', label: 'On days' },
            { value: 'perWeek', label: 'Times a week' },
            { value: 'everyN', label: 'Every few days' },
          ]}
        />
        <View style={{ marginTop: space.md }}>
          {freq === 'days' && (
            <View style={styles.weekdays}>
              {WEEKDAY_LETTERS.map((l, i) => {
                const on = weekdays.includes(i);
                return (
                  <Pressable
                    key={i}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: on }}
                    onPress={() => setWeekdays((w) => (w.includes(i) ? w.filter((x) => x !== i) : [...w, i].sort()))}
                    style={[styles.weekday, on && styles.weekdayOn]}
                  >
                    <AppText variant="label" color={on ? colors.white : colors.text}>
                      {l}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
          {freq === 'perWeek' && <Stepper value={perWeek} min={1} max={6} suffix={perWeek === 1 ? 'time a week' : 'times a week'} onChange={setPerWeek} />}
          {freq === 'everyN' && <Stepper value={everyN} min={2} max={14} prefix="Every" suffix="days" onChange={setEveryN} />}
        </View>

        <SectionTitle>When</SectionTitle>
        <Segmented<TimeOfDay>
          value={timeOfDay}
          onChange={setTimeOfDay}
          options={[
            { value: 'morning', label: 'Morning' },
            { value: 'afternoon', label: 'Afternoon' },
            { value: 'night', label: 'Evening' },
          ]}
        />

        <SectionTitle>Reminder</SectionTitle>
        <View style={styles.reminderRow}>
          <View style={{ flex: 1 }}>
            <AppText>Remind me</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              A gentle note from Mochi at this time
            </AppText>
          </View>
          <Switch
            value={reminderOn}
            onValueChange={async (on) => {
              if (on && Platform.OS !== 'web' && !(await askPermission())) {
                showToast('Let me send notes first: Settings → Notifications.');
                return;
              }
              setReminderOn(on);
            }}
            trackColor={{ false: colors.sandDeep, true: colors.tealDark }}
            thumbColor={colors.white}
          />
        </View>
        {reminderOn && (
          <View style={styles.timeRow}>
            <IconButton icon="minus" label="Earlier" size={36} onPress={() => stepTime(-15)} />
            <AppText style={styles.time}>{formatTime(remHour, remMin)}</AppText>
            <IconButton icon="plus" label="Later" size={36} onPress={() => stepTime(15)} />
          </View>
        )}

        <PushButton label={existing ? 'Save' : 'Plant habit'} onPress={save} disabled={!canSave} style={{ marginTop: space.xl }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function formatTime(h: number, m: number) {
  const ampm = h < 12 ? 'am' : 'pm';
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
}

function Stepper({ value, min, max, prefix, suffix, onChange }: { value: number; min: number; max: number; prefix?: string; suffix: string; onChange: (n: number) => void }) {
  return (
    <View style={styles.stepper}>
      <IconButton icon="minus" label="Less" size={36} onPress={() => onChange(Math.max(min, value - 1))} />
      <AppText variant="headline" style={{ flex: 1, textAlign: 'center' }}>
        {prefix ? `${prefix} ` : ''}
        {value} {suffix}
      </AppText>
      <IconButton icon="plus" label="More" size={36} onPress={() => onChange(Math.min(max, value + 1))} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  template: { backgroundColor: colors.creamMid, paddingHorizontal: 14, height: 40, justifyContent: 'center', borderRadius: radius.full },
  nameRow: { flexDirection: 'row', gap: 10 },
  emojiBox: { width: 56, height: 56, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  input: { flex: 1, minWidth: 0, height: 56, borderRadius: radius.md, backgroundColor: colors.cream, paddingHorizontal: 16, fontFamily: fonts.bold, fontSize: 17, color: colors.text },
  picker: { marginTop: 10, backgroundColor: colors.cream, borderRadius: radius.md, padding: 12, gap: 12 },
  tints: { flexDirection: 'row', justifyContent: 'space-between' },
  tint: { width: 32, height: 32, borderRadius: 16 },
  tintOn: { borderWidth: 3, borderColor: colors.brownDark },
  emojis: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  emoji: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  reminderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.cream, borderRadius: radius.md, padding: 14, borderWidth: 1, borderColor: colors.border },
  timeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, backgroundColor: colors.cream, borderRadius: radius.md, padding: 8, borderWidth: 1, borderColor: colors.border },
  time: { flex: 1, textAlign: 'center', fontFamily: fonts.roundBold, fontSize: 26, lineHeight: 32, color: colors.text },
  weekdays: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.creamMid, alignItems: 'center', justifyContent: 'center' },
  weekdayOn: { backgroundColor: colors.brownDark },
  stepper: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.cream, borderRadius: radius.md, padding: 8 },
});
