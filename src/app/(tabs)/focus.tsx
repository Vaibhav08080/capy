/**
 * FOCUS (setup) — one screen, no scrolling: pick a length, (optionally) say what it's for, start.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { askOnceForFocus } from '@/lib/reminders';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Mochi } from '@/components/mochi/Mochi';
import { PushButton } from '@/components/PushButton';
import { TopBar } from '@/components/TopBar';
import { Chip, IconButton, Segmented } from '@/components/ui';
import { focusReward } from '@/lib/progress';
import { feedback } from '@/lib/feedback';
import type { FocusMode } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space, TAB_BAR_SPACE } from '@/theme';

const PRESETS = [15, 25, 45, 60];

export default function FocusSetup() {
  const insets = useSafeAreaInsets();
  const session = useGameStore((s) => s.activeSession);
  const capyName = useGameStore((s) => s.capyName);
  const [minutes, setMinutes] = useState(25);
  const [mode, setMode] = useState<FocusMode>('timer');
  const [intention, setIntention] = useState('');
  const [strict, setStrict] = useState(false);
  const reward = focusReward(minutes, strict);

  const start = () => {
    feedback.tap();
    useGameStore.getState().startSession({ intention, mode, minutes, strict });
    router.push('/session');
    askOnceForFocus();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'android' ? 'height' : undefined} style={{ flex: 1 }}>
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ flexGrow: 1, paddingTop: insets.top, paddingBottom: TAB_BAR_SPACE + insets.bottom }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      showsVerticalScrollIndicator={false}
    >
      <TopBar title="Focus" />

      <View style={styles.hero}>
        <View style={styles.halo}>
          <Mochi size={140} mood="curious" idle pettable />
        </View>
        <AppText variant="bodySm" color={colors.textMuted} center>
          {capyName} will soak quietly while you work.
        </AppText>
      </View>

      {mode === 'timer' ? (
        <View style={styles.timeRow}>
          <IconButton icon="minus" label="Five minutes less" bg={colors.creamMid} onPress={() => setMinutes((m) => Math.max(5, m - 5))} />
          <View style={{ alignItems: 'center', minWidth: 140 }}>
            <AppText style={styles.minutes}>{minutes}</AppText>
            <AppText variant="caption" color={colors.textSoft}>
              minutes · +{reward.oranges} oranges
            </AppText>
          </View>
          <IconButton icon="plus" label="Five minutes more" bg={colors.creamMid} onPress={() => setMinutes((m) => Math.min(120, m + 5))} />
        </View>
      ) : (
        <View style={[styles.timeRow, { height: 88 + 52 }]}>
          <AppText variant="bodySm" color={colors.textMuted} center>
            Stop whenever you're done.{'\n'}1 orange per minute (up to 2 hours).
          </AppText>
        </View>
      )}

      {mode === 'timer' && (
        <View style={styles.presets}>
          {PRESETS.map((p) => (
            <Chip key={p} label={`${p}m`} active={p === minutes} onPress={() => setMinutes(p)} />
          ))}
        </View>
      )}

      <TextInput
        value={intention}
        onChangeText={setIntention}
        placeholder="What are we working on? I won't tell anyone."
        placeholderTextColor={colors.textSoft}
        style={styles.input}
        maxLength={50}
      />

      <View style={styles.options}>
        <View style={{ flex: 1 }}>
          <Segmented<FocusMode>
            value={mode}
            onChange={setMode}
            options={[
              { value: 'timer', label: 'Timer' },
              { value: 'stopwatch', label: 'Stopwatch' },
            ]}
          />
        </View>
        <Pressable style={styles.strict} onPress={() => setStrict((v) => !v)} accessibilityRole="switch" accessibilityState={{ checked: strict }}>
          <AppText variant="caption" color={colors.textMuted}>
            Strict
          </AppText>
          <Switch value={strict} onValueChange={setStrict} trackColor={{ false: colors.sandDeep, true: colors.tealDark }} thumbColor={colors.white} />
        </Pressable>
      </View>
      <AppText variant="caption" color={colors.textSoft} style={{ marginTop: 6 }}>
        {strict ? 'Strict: leaving the app for more than 10 seconds ends it. 1.5× oranges.' : 'Long, quiet steam (10+ minutes) can bring a visitor.'}
      </AppText>

      <View style={{ flex: 1, minHeight: space.lg }} />
      {session ? (
        <PushButton label="Back to your session" icon="timer-sand" variant="teal" onPress={() => router.push('/session')} />
      ) : (
        <PushButton label={mode === 'timer' ? `Start · ${minutes} min` : 'Start stopwatch'} icon="play" onPress={start} />
      )}
    </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: space.margin },
  hero: { alignItems: 'center', gap: 8, marginTop: space.sm },
  halo: { width: 176, height: 176, borderRadius: 88, backgroundColor: colors.creamMid, alignItems: 'center', justifyContent: 'center' },
  timeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.lg, marginTop: space.lg },
  minutes: { fontFamily: fonts.roundBold, fontSize: 58, lineHeight: 64, color: colors.text, fontVariant: ['tabular-nums'] },
  presets: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginTop: space.md },
  input: { height: 52, borderRadius: radius.full, backgroundColor: colors.cream, paddingHorizontal: 18, fontFamily: fonts.semibold, fontSize: 15, color: colors.text, marginTop: space.lg },
  options: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginTop: space.md },
  strict: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
