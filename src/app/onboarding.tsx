/**
 * ONBOARDING — 4 quick steps, first win in under a minute:
 *   1. Meet the capybara   2. Name them   3. Pick 1–3 habits   4. Check one off (oranges fly!)
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { flyOranges } from '@/components/fx/rewardFx';
import { HabitRow } from '@/components/HabitRow';
import { Mochi } from '@/components/mochi/Mochi';
import { OrangeCounter } from '@/components/OrangeCounter';
import { PushButton } from '@/components/PushButton';
import { GOALS, HABIT_TEMPLATES, suggestHabits, type GoalId } from '@/data/habitPresets';
import { HabitArt } from '@/components/HabitArt';
import { IslandScene } from '@/components/island/IslandScene';
import { showToast } from '@/components/Toast';
import { importBackup } from '@/lib/backup';
import { feedback } from '@/lib/feedback';
import { mochiReact } from '@/store/mochiBus';
import type { Habit } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

const NAMES = ['Mochi', 'Yuzu', 'Biscuit', 'Tofu', 'Dumpling', 'Kiwi', 'Pudding', 'Momo'];
const EVERY_DAY = { type: 'daily' as const, weekdays: [0, 1, 2, 3, 4, 5, 6] };

export default function Onboarding() {
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const islandW = Math.min(screenW - space.margin * 2, 340);
  const hasOnboarded = useGameStore((s) => s.hasOnboarded);
  const [step, setStep] = useState(0);
  const [name, setName] = useState('Mochi');
  const [picked, setPicked] = useState<string[]>([]);
  const [goals, setGoals] = useState<GoalId[]>([]);
  const [phase, setPhase] = useState<'goals' | 'habits'>('goals');
  const MAX = 6;
  const [checked, setChecked] = useState(false);
  const firstHabit = useGameStore((s) => s.habits[0]);

  if (hasOnboarded && step < 3) return <Redirect href="/" />;

  const togglePick = (n: string) =>
    setPicked((p) => (p.includes(n) ? p.filter((x) => x !== n) : p.length >= MAX ? p : [...p, n]));
  const toggleGoal = (g: GoalId) => setGoals((list) => (list.includes(g) ? list.filter((x) => x !== g) : [...list, g]));
  // the habits list shows the ones that fit your goals first
  const ordered = [...HABIT_TEMPLATES].sort((a, b) => Number(b.goals.some((g) => goals.includes(g))) - Number(a.goals.some((g) => goals.includes(g))));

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
    <KeyboardAvoidingView behavior="padding" style={[styles.root, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]}>
      {/* progress dots */}
      <View style={styles.dots}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={[styles.dot, i <= step + (step > 2 || (step === 2 && phase === 'habits') ? 1 : 0) && styles.dotOn]} />
        ))}
      </View>

      {step === 0 && (
        <Animated.View key="s0" entering={FadeIn.duration(400)} style={styles.step}>
          <View style={styles.center}>
            {/* the cold, foggy sandbar where it all starts */}
            <View style={styles.islandCard}>
              <IslandScene width={islandW} placed={[]} stage={0} mochiMood="sad" warmth={0} time="day" />
            </View>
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
          <Pressable
            accessibilityRole="button"
            style={{ alignSelf: 'center', padding: 12 }}
            onPress={async () => {
              const r = await importBackup();
              if (r.message) showToast(r.message);
              if (r.ok) router.replace('/');
            }}
          >
            <AppText variant="label" color={colors.textMuted}>
              Coming back? Restore from a backup
            </AppText>
          </Pressable>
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

      {step === 2 && phase === 'goals' && (
        <Animated.View key="s2a" entering={FadeInDown.duration(350)} style={styles.step}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: space.md, paddingBottom: space.lg }} showsVerticalScrollIndicator={false}>
            <View style={{ alignItems: 'center' }}>
              <Mochi size={120} mood="curious" listen pettable />
            </View>
            <AppText variant="title" center>
              What do you want more of?
            </AppText>
            <AppText variant="bodySm" color={colors.textMuted} center>
              Pick as many as you like. I'll suggest small things that help.
            </AppText>
            <View style={styles.goals}>
              {GOALS.map((g) => {
                const on = goals.includes(g.id);
                return (
                  <Pressable key={g.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggleGoal(g.id)} style={[styles.goal, on && styles.goalOn]}>
                    <AppText style={{ fontSize: 22, lineHeight: 28 }}>{g.emoji}</AppText>
                    <AppText variant="label" color={on ? colors.text : colors.textMuted}>
                      {g.label}
                    </AppText>
                  </Pressable>
                );
              })}
            </View>
          </ScrollView>
          <PushButton
            label={goals.length ? 'Show me ideas' : 'Skip, show me ideas'}
            onPress={() => {
              setPicked(suggestHabits(goals.length ? goals : ['calm', 'glow'], goals.length ? MAX : 3));
              mochiReact('happy');
              setPhase('habits');
            }}
          />
        </Animated.View>
      )}

      {step === 2 && phase === 'habits' && (
        <Animated.View key="s2b" entering={FadeInDown.duration(350)} style={styles.step}>
          <AppText variant="title">What small things should we start with?</AppText>
          <AppText variant="bodySm" color={colors.textMuted} style={{ marginTop: 4, marginBottom: space.md }}>
            I picked these for you. Up to {MAX}. Tiny is how springs warm up. (You can change them later.)
          </AppText>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 8, paddingBottom: space.lg }} showsVerticalScrollIndicator={false}>
            {ordered.map((t) => {
              const on = picked.includes(t.name);
              return (
                <Pressable key={t.name} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => togglePick(t.name)} style={[styles.habitCard, on && styles.habitCardOn]}>
                  <HabitArt name={t.name} emoji={t.emoji} tint={t.tint} size={48} />
                  <AppText variant="label" style={{ flex: 1 }}>
                    {t.name}
                  </AppText>
                  <View style={[styles.tick, on && styles.tickOn]}>{on && <MaterialCommunityIcons name="check-bold" size={16} color={colors.white} />}</View>
                </Pressable>
              );
            })}
          </ScrollView>
          <PushButton label={picked.length ? `These ${picked.length}, please` : 'Pick at least one'} disabled={picked.length === 0} onPress={goToWin} />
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
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: space.margin },
  islandCard: { borderRadius: radius.xl, overflow: 'hidden' },
  goals: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  goal: { width: '46%', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, height: 56, borderRadius: radius.md, backgroundColor: colors.cream, borderWidth: 1.5, borderColor: colors.border },
  goalOn: { backgroundColor: colors.orangeSoft, borderColor: colors.orange },
  habitCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, paddingRight: 14, borderRadius: radius.md, backgroundColor: colors.cream, borderWidth: 1.5, borderColor: colors.border },
  habitCardOn: { borderColor: colors.orange, backgroundColor: colors.orangeSoft },
  tick: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: colors.sandDeep, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  tickOn: { backgroundColor: colors.green, borderColor: colors.green },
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
