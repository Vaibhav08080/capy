import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { Screen } from '@/components/Screen';
import { Card, Pill, SegmentedControl } from '@/components/ui';
import { images } from '@/data/images';
import { FRIEND_DROP_CHANCE, focusReward } from '@/lib/progress';
import type { FocusMode } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, fonts, radius, space } from '@/theme';

const PRESETS = [
  { minutes: 15, label: 'Quick' },
  { minutes: 25, label: 'Classic' },
  { minutes: 45, label: 'Deep' },
  { minutes: 60, label: 'Master' },
];

const INTENTION_TAGS = ['🎨 Design', '📚 Study', '💻 Coding', '📖 Reading', '✍️ Writing'];

/** The "Cozy Study Session" screen where you configure and start a focus session. */
export function FocusSetup() {
  const capyName = useGameStore((s) => s.capyName);
  const startSession = useGameStore((s) => s.startSession);

  const [mode, setMode] = useState<FocusMode>('timer');
  const [minutes, setMinutes] = useState(25);
  const [intention, setIntention] = useState('');
  const [hardcore, setHardcore] = useState(false);

  const reward = focusReward(minutes, hardcore);

  return (
    <Screen>
      <View style={{ alignItems: 'center', marginTop: space.sm }}>
        <Pill label="🍃 DEEP FOCUS SANCTUARY" bg={colors.creamMid} color={colors.brownDark} style={styles.badge} />
        <AppText variant="headlineLg" center style={{ marginTop: 8 }}>
          Cozy Study Session
        </AppText>
        <AppText variant="bodyMd" color={colors.textMuted} center>
          {capyName} put on tiny glasses to study with you 📚
        </AppText>
        <View style={styles.speech}>
          <View style={styles.speechDot} />
          <AppText variant="labelMd">
            "Ready for deep work! ✨ +{mode === 'timer' ? reward.oranges : '1/min'} 🍊 on finish"
          </AppText>
        </View>
      </View>

      <View style={styles.artCard}>
        <Image source={images.capyStudy} style={styles.art} contentFit="cover" transition={250} />
        <View style={styles.artTag}>
          <MaterialCommunityIcons name="leaf" size={12} color={colors.tealDark} />
          <AppText variant="labelSm">Calm & Focused</AppText>
        </View>
      </View>

      <SegmentedControl<FocusMode>
        value={mode}
        onChange={setMode}
        options={[
          { value: 'timer', label: 'Timer', icon: 'timer-sand' },
          { value: 'stopwatch', label: 'Stopwatch', icon: 'timer-outline' },
        ]}
      />

      {/* intention */}
      <Card style={styles.section}>
        <AppText variant="labelSm" color={colors.brownDark}>
          FOCUS INTENTION
        </AppText>
        <View style={styles.inputRow}>
          <MaterialCommunityIcons name="target" size={20} color={colors.brown} />
          <TextInput
            value={intention}
            onChangeText={setIntention}
            placeholder="What are you focusing on?"
            placeholderTextColor={colors.textSoft}
            style={styles.input}
            maxLength={50}
          />
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {INTENTION_TAGS.map((tag) => (
            <Pressable key={tag} onPress={() => setIntention(tag.slice(2).trim())} style={styles.tag}>
              <AppText variant="labelMd">{tag}</AppText>
            </Pressable>
          ))}
        </ScrollView>
      </Card>

      {/* duration */}
      {mode === 'timer' ? (
        <Card style={[styles.section, { alignItems: 'center' }]}>
          <AppText variant="labelSm" color={colors.brownDark}>
            DURATION
          </AppText>
          <AppText style={styles.bigTime}>
            {minutes}:00 <AppText variant="headlineMd">min</AppText>
          </AppText>
          <View style={styles.presets}>
            {PRESETS.map((p) => {
              const active = p.minutes === minutes;
              return (
                <Pressable key={p.minutes} onPress={() => setMinutes(p.minutes)} style={[styles.preset, active && styles.presetActive]}>
                  <AppText variant="headlineSm" color={active ? colors.white : colors.text}>
                    {p.minutes}
                  </AppText>
                  <AppText variant="labelSm" color={active ? colors.white : colors.textMuted}>
                    {p.label}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.rewardRow}>
            <RewardStat emoji="🍊" label="Oranges" value={`+${reward.oranges}`} />
            <RewardStat emoji="⭐" label="XP Gain" value={`+${reward.xp}`} />
            <RewardStat emoji="🎁" label="Friend drop" value={`${FRIEND_DROP_CHANCE * 100}%`} />
          </View>
        </Card>
      ) : (
        <Card style={[styles.section, { alignItems: 'center' }]}>
          <AppText variant="headlineSm">Open-ended focus ⏱️</AppText>
          <AppText variant="bodyMd" color={colors.textMuted} center>
            Stop whenever you're done. You earn 1 🍊 and 2 XP per minute (minimum 1 minute).
          </AppText>
        </Card>
      )}

      {/* hardcore */}
      <View style={styles.hardcore}>
        <View style={styles.flame}>
          <AppText style={{ fontSize: 22, lineHeight: 28 }}>🔥</AppText>
        </View>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <AppText variant="headlineSm">Hardcore Mode</AppText>
            <Pill label="1.5x 🍊" bg={colors.brownDark} color={colors.white} />
          </View>
          <AppText variant="bodySm" color={colors.textMuted}>
            Leaving the app ends the session. {capyName} gets sad!
          </AppText>
        </View>
        <Switch
          value={hardcore}
          onValueChange={setHardcore}
          trackColor={{ false: colors.sandDeep, true: colors.orange }}
          thumbColor={colors.white}
        />
      </View>

      <PushButton
        label={mode === 'timer' ? `Start Focus • ${minutes} min` : 'Start Stopwatch'}
        icon="play"
        height={60}
        style={{ marginTop: space.lg }}
        onPress={() => startSession({ intention, mode, minutes, hardcore })}
      />
    </Screen>
  );
}

function RewardStat({ emoji, label, value }: { emoji: string; label: string; value: string }) {
  return (
    <View style={styles.rewardStat}>
      <AppText style={{ fontSize: 18, lineHeight: 24 }}>{emoji}</AppText>
      <View>
        <AppText variant="labelSm" color={colors.textMuted}>
          {label}
        </AppText>
        <AppText variant="labelLg" color={colors.brownDark}>
          {value}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 12, paddingVertical: 5 },
  speech: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
    marginTop: space.md,
    ...cardShadow,
  },
  speechDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.brownDark },
  artCard: {
    marginVertical: space.lg,
    borderRadius: radius.xl,
    padding: 10,
    backgroundColor: colors.creamMid,
    ...cardShadow,
  },
  art: { width: '100%', aspectRatio: 1.1, borderRadius: radius.lg },
  artTag: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  section: { marginTop: space.md, gap: 12 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.creamLow,
    borderRadius: radius.full,
    paddingHorizontal: 16,
    height: 52,
  },
  input: { flex: 1, fontFamily: fonts.bold, fontSize: 16, color: colors.text, height: '100%' },
  tag: { backgroundColor: colors.creamMid, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.full },
  bigTime: { fontFamily: fonts.black, fontSize: 48, lineHeight: 58, color: colors.text, fontVariant: ['tabular-nums'] },
  presets: { flexDirection: 'row', gap: 8, width: '100%' },
  preset: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.md, backgroundColor: colors.creamLow },
  presetActive: { backgroundColor: colors.orange, borderBottomWidth: 3, borderBottomColor: colors.orangeDark },
  rewardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    backgroundColor: colors.creamLow,
    borderRadius: radius.md,
    padding: 10,
  },
  rewardStat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hardcore: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: space.md,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.creamMid,
  },
  flame: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.orangeSoft, alignItems: 'center', justifyContent: 'center' },
});
