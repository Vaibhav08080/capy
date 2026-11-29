/**
 * ADD HABIT — "Plant a New Habit 🌱" sheet.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { IconButton, SectionLabel, SegmentedControl } from '@/components/ui';
import { HABIT_EMOJIS, HABIT_TEMPLATES, HABIT_TINTS } from '@/data/habitPresets';
import { WEEKDAY_LETTERS } from '@/lib/dates';
import type { HabitRepeat, TimeOfDay } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

type RepeatType = HabitRepeat['type'];

export default function AddHabit() {
  const insets = useSafeAreaInsets();
  const addHabit = useGameStore((s) => s.addHabit);
  const capyName = useGameStore((s) => s.capyName);

  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🍵');
  const [showEmojis, setShowEmojis] = useState(false);
  const [tint, setTint] = useState(HABIT_TINTS[0]);
  const [repeatType, setRepeatType] = useState<RepeatType>('daily');
  const [weekdays, setWeekdays] = useState([0, 1, 2, 3, 4, 5, 6]);
  const [everyN, setEveryN] = useState(2);
  const [perWeek, setPerWeek] = useState(3);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('morning');

  const toggleWeekday = (i: number) =>
    setWeekdays((days) => (days.includes(i) ? days.filter((d) => d !== i) : [...days, i].sort()));

  const canSave = name.trim().length > 0 && (repeatType !== 'daily' || weekdays.length > 0);

  const save = () => {
    if (!canSave) return;
    const repeat: HabitRepeat =
      repeatType === 'daily'
        ? { type: 'daily', weekdays }
        : repeatType === 'everyN'
          ? { type: 'everyN', n: everyN }
          : { type: 'perWeek', timesPerWeek: perWeek };
    addHabit({ name: name.trim(), emoji, tint: tint.value, repeat, timeOfDay });
    showToast(`🌱 "${name.trim()}" planted!`);
    router.back();
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ padding: space.lg, paddingTop: insets.top + space.md, paddingBottom: insets.bottom + 40 }}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.handle} />
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <AppText variant="headlineLg">Plant a New Habit 🌱</AppText>
            <AppText variant="bodyMd" color={colors.textMuted}>
              {capyName} loves watching your rituals bloom
            </AppText>
          </View>
          <IconButton icon="close" onPress={() => router.back()} bg={colors.creamMid} />
        </View>

        <SectionLabel>Quick inspiration</SectionLabel>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {HABIT_TEMPLATES.map((t) => (
            <Pressable
              key={t.name}
              style={styles.template}
              onPress={() => {
                setName(t.name);
                setEmoji(t.emoji);
                setTimeOfDay(t.timeOfDay);
              }}
            >
              <AppText variant="labelLg">
                {t.emoji} {t.name}
              </AppText>
            </Pressable>
          ))}
        </ScrollView>

        <SectionLabel>Habit name</SectionLabel>
        <View style={styles.nameRow}>
          <Pressable style={[styles.emojiBox, { backgroundColor: tint.value }]} onPress={() => setShowEmojis((v) => !v)}>
            <AppText style={{ fontSize: 30, lineHeight: 38 }}>{emoji}</AppText>
          </Pressable>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Drink Warm Green Tea"
            placeholderTextColor={colors.textSoft}
            style={styles.input}
            maxLength={40}
            returnKeyType="done"
          />
        </View>
        {showEmojis && (
          <View style={styles.emojiGrid}>
            {HABIT_EMOJIS.map((e) => (
              <Pressable
                key={e}
                onPress={() => {
                  setEmoji(e);
                  setShowEmojis(false);
                }}
                style={[styles.emojiOption, e === emoji && { backgroundColor: colors.orangeSoft }]}
              >
                <AppText style={{ fontSize: 24, lineHeight: 30 }}>{e}</AppText>
              </Pressable>
            ))}
          </View>
        )}

        <SectionLabel right={<AppText variant="labelMd" color={colors.textMuted}>{tint.name}</AppText>}>
          Sanctuary tint
        </SectionLabel>
        <View style={styles.tintRow}>
          {HABIT_TINTS.map((t) => (
            <Pressable
              key={t.value}
              onPress={() => setTint(t)}
              style={[styles.tint, { backgroundColor: t.value }, t.value === tint.value && styles.tintSelected]}
            >
              {t.value === tint.value && <AppText variant="labelLg">✓</AppText>}
            </Pressable>
          ))}
        </View>

        <SectionLabel>Frequency</SectionLabel>
        <SegmentedControl<RepeatType>
          value={repeatType}
          onChange={setRepeatType}
          options={[
            { value: 'daily', label: 'Daily' },
            { value: 'everyN', label: 'Every N Days' },
            { value: 'perWeek', label: 'N Times/Wk' },
          ]}
        />
        <View style={{ marginTop: space.md }}>
          {repeatType === 'daily' && (
            <View style={styles.weekdays}>
              {WEEKDAY_LETTERS.map((letter, i) => {
                const on = weekdays.includes(i);
                return (
                  <Pressable key={i} onPress={() => toggleWeekday(i)} style={[styles.weekday, on && styles.weekdayOn]}>
                    <AppText variant="labelLg" color={on ? colors.white : colors.text}>
                      {letter}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          )}
          {repeatType === 'everyN' && <Stepper label="Repeat every" value={everyN} unit="days" min={2} max={14} onChange={setEveryN} />}
          {repeatType === 'perWeek' && <Stepper label="Complete" value={perWeek} unit="times a week" min={1} max={6} onChange={setPerWeek} />}
        </View>

        <SectionLabel>Time of day</SectionLabel>
        <SegmentedControl<TimeOfDay>
          value={timeOfDay}
          onChange={setTimeOfDay}
          options={[
            { value: 'morning', label: '☀️ Morning' },
            { value: 'afternoon', label: '🌤️ Afternoon' },
            { value: 'night', label: '🌙 Night' },
          ]}
        />

        <PushButton label="Plant Habit · +10 🍊 each" icon="sprout" onPress={save} disabled={!canSave} style={{ marginTop: space.xl }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** − value + control */
function Stepper({ label, value, unit, min, max, onChange }: { label: string; value: number; unit: string; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <View style={styles.stepper}>
      <AppText variant="bodyLg">{label}</AppText>
      <View style={styles.stepperControls}>
        <IconButton icon="minus" size={34} onPress={() => onChange(Math.max(min, value - 1))} />
        <AppText variant="headlineMd" style={{ minWidth: 28, textAlign: 'center' }}>
          {value}
        </AppText>
        <IconButton icon="plus" size={34} onPress={() => onChange(Math.min(max, value + 1))} />
      </View>
      <AppText variant="bodyLg">{unit}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.white },
  handle: { width: 44, height: 5, borderRadius: 3, backgroundColor: colors.sandDeep, alignSelf: 'center', marginBottom: space.md },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  template: {
    backgroundColor: colors.creamLow,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.full,
    borderBottomWidth: 2,
    borderBottomColor: colors.sandDeep,
  },
  nameRow: { flexDirection: 'row', gap: 10 },
  emojiBox: { width: 60, height: 60, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  input: {
    flex: 1,
    minWidth: 0, // lets the input shrink next to a button (needed on web)
    height: 60,
    borderRadius: radius.md,
    backgroundColor: colors.creamLow,
    paddingHorizontal: 16,
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.text,
  },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10, backgroundColor: colors.creamLow, borderRadius: radius.md, padding: 8 },
  emojiOption: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  tintRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.creamLow, borderRadius: radius.md, padding: 12 },
  tint: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  tintSelected: { borderWidth: 3, borderColor: colors.brown },
  weekdays: { flexDirection: 'row', justifyContent: 'space-between' },
  weekday: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.creamMid, alignItems: 'center', justifyContent: 'center' },
  weekdayOn: { backgroundColor: colors.brown },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.creamLow, borderRadius: radius.md, padding: 12 },
  stepperControls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
