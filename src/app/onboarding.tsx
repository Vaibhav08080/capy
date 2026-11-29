/**
 * ONBOARDING — 4 quick steps, first win in under a minute:
 *   1. Meet the capybara   2. Name them   3. Pick 1–3 habits   4. Check one off (oranges fly!)
 */
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { flyOranges } from '@/components/fx/rewardFx';
import { HabitRow } from '@/components/HabitRow';
import { Mochi } from '@/components/mochi/Mochi';
import { OrangeCounter } from '@/components/OrangeCounter';
import { PushButton } from '@/components/PushButton';
import { HABIT_TEMPLATES } from '@/data/habitPresets';
import { feedback } from '@/lib/feedback';
import { mochiReact } from '@/store/mochiBus';
import type { Habit } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

const NAMES = ['Mochi', 'Yuzu', 'Biscuit', 'Tofu', 'Dumpling', 'Kiwi', 'Pudding', 'Momo'];
const EVERY_DAY = { type: 'daily' as const, weekdays: [0, 1, 2, 3, 4, 5, 6] };

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const hasOnboarded = useGameStore((s) => s.hasOnboarded);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('Mochi');
  const [picked, setPicked] = useState<string[]>(['Drink water']);
  const [checked, setChecked] = useState(false);
  const firstHabit = useGameStore((s) => s.habits[0]);

  if (hasOnboarded && step < 3) return <Redirect href="/" />;

  const togglePick = (n: string) =>
    setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : p.length >= 3 ? p : [...p, n]));

  const goToWin = () => {
    const habits = HABIT_TEMPLATES.filter((t) => picked.includes(t.name)).map((t) => ({ ...t, repeat: EVERY_DAY }));
    useGameStore.getState().completeOnboarding(name, habits);
    setStep(3);
  };

  const win = (habit: Habit, point: { x: number; y: number }) => {
    if (checked) return;
    const res = useGameStore.getState().toggleHabit(habit.id);
    useGameStore.getState().markFirst('firstHabit');
    setChecked(true);
    feedback.success();
    mochiReact('excited');
    flyOranges(point, res?.oranges ?? 5);
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]}>
      {/* progress dots */}
      <View style={styles.dots}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={[styles.dot, i <= step && styles.dotOn]} />
        ))}
      </View>

      {step === 0 && (
        <Animated.View key="s0" entering={FadeIn.duration(400)} style={styles.step}>
          <View style={styles.center}>
            <Mochi size={220} mood="sad" listen pettable idle />
            <AppText variant="display" center>
              Oh! A visitor.
            </AppText>
            <AppText color={colors.textMuted} center>
              I washed up on a tiny sandbar. The spring here is cold, and it's a bit lonely. But I heard small good habits can warm it up… Will you help me?
            </AppText>
          </View>
          <PushButton
            label="I'll stay a while"
            onPress={() => {
              mochiReact('excited');
              setStep(1);
            }}
          />
        </Animated.View>
      )}

      {step === 1 && (
        <Animated.View key="s1" entering={FadeInDown.duration(350)} style={styles.step}>
          <View style={styles.center}>
            <Mochi size={170} mood="curious" listen pettable />
            <AppText variant="title" center>
              What should I be called?
            </AppText>
            <View style={styles.nameRow}>
              <TextInput value={name} onChangeText={setName} maxLength={16} style={styles.input} autoFocus selectTextOnFocus />
              <Pressable
                accessibilityLabel="Random name"
                style={styles.dice}
                onPress={() => {
                  setName(NAMES[Math.floor(Math.random() * NAMES.length)]);
                  mochiReact('surprised');
                }}
              >
                <AppText style={{ fontSize: 22 }}>🎲</AppText>
              </Pressable>
            </View>
          </View>
          <PushButton label={`Hi, ${name.trim() || 'Mochi'}!`} disabled={!name.trim()} onPress={() => setStep(2)} />
        </Animated.View>
      )}

      {step === 2 && (
        <Animated.View key="s2" entering={FadeInDown.duration(350)} style={styles.step}>
          <View style={{ flex: 1, gap: space.md }}>
            <AppText variant="title">Pick up to 3 small habits</AppText>
            <AppText variant="bodySm" color={colors.textMuted}>
              Start tiny. You can add or change these anytime.
            </AppText>
            <View style={styles.chips}>
              {HABIT_TEMPLATES.map((t) => {
                const on = picked.includes(t.name);
                return (
                  <Pressable key={t.name} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => togglePick(t.name)} style={[styles.chip, on && styles.chipOn]}>
                    <AppText style={{ fontSize: 18 }}>{t.emoji}</AppText>
                    <AppText variant="label" color={on ? colors.white : colors.text}>
                      {t.name}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <PushButton label={`These ${picked.length}, please`} disabled={picked.length === 0} onPress={goToWin} />
        </Animated.View>
      )}

      {step === 3 && firstHabit && (
        <Animated.View key="s3" entering={FadeInDown.duration(350)} style={styles.step}>
          <View style={styles.counterRow}>
            <OrangeCounter />
          </View>
          <View style={styles.center}>
            <Mochi size={170} mood={checked ? 'happy' : 'curious'} listen />
            <AppText variant="title" center>
              {checked ? 'Oh! An orange washed up!' : 'Done one of these already today?'}
            </AppText>
            <AppText color={colors.textMuted} center>
              {checked ? "Every time you do a small thing, an orange washes up. I don't know why. I'm not asking questions." : 'Tap it. Even a tiny bit counts.'}
            </AppText>
            <View style={styles.winCard}>
              <HabitRow habit={firstHabit} done={checked} meta="Every day" onToggle={win} last />
            </View>
          </View>
          <PushButton label={checked ? 'See my island' : "I'll do it later"} variant={checked ? 'orange' : 'cream'} onPress={() => router.replace('/')} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: space.margin },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.sandDeep },
  dotOn: { width: 24, backgroundColor: colors.orange },
  step: { flex: 1, paddingTop: space.lg },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  nameRow: { flexDirection: 'row', gap: 8, alignSelf: 'stretch' },
  input: { flex: 1, minWidth: 0, height: 56, borderRadius: radius.full, backgroundColor: colors.cream, paddingHorizontal: 20, fontFamily: fonts.extrabold, fontSize: 20, color: colors.text, textAlign: 'center' },
  dice: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.creamMid, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 48, paddingHorizontal: 16, borderRadius: radius.full, backgroundColor: colors.cream },
  chipOn: { backgroundColor: colors.brownDark },
  counterRow: { alignItems: 'flex-end' },
  winCard: { alignSelf: 'stretch', backgroundColor: colors.cream, borderRadius: radius.lg, paddingHorizontal: space.lg, marginTop: space.md },
});
