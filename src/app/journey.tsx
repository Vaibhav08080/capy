/**
 * JOURNEY — you and Mochi: level, streaks, this week, habits, friends, settings.
 * Everything "numbers" lives here, one tap away from the calm home screen.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionSheet } from '@/components/ActionSheet';
import { AppText } from '@/components/AppText';
import { Mochi } from '@/components/mochi/Mochi';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { IconButton, ProgressBar, SectionTitle } from '@/components/ui';
import { FRIENDS, RARITY_COLOR } from '@/data/friends';
import { addDays, fromDayKey, todayKey } from '@/lib/dates';
import { consistency } from '@/lib/progress';
import { useLevel, useStreaks } from '@/store/selectors';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

const SHADOW = { fur: '#D8CBBB', dark: '#CDBFAE', belly: '#D8CBBB', muzzle: '#CDBFAE' };

export default function Journey() {
  const insets = useSafeAreaInsets();
  const capyName = useGameStore((s) => s.capyName);
  const habits = useGameStore((s) => s.habits);
  const completions = useGameStore((s) => s.completions);
  const sessions = useGameStore((s) => s.sessions);
  const friends = useGameStore((s) => s.friends);
  const freezes = useGameStore((s) => s.freezes);
  const bond = useGameStore((s) => s.bond);
  const haptics = useGameStore((s) => s.haptics);
  const { setCapyName, setHaptics, resetProgress, petMochi } = useGameStore.getState();
  const level = useLevel();
  const streaks = useStreaks();
  const [name, setName] = useState(capyName);
  const [confirmReset, setConfirmReset] = useState(false);
  const today = todayKey();

  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
    const minutes = days.map((d) => sessions.filter((s) => s.day === d).reduce((n, s) => n + s.minutes, 0));
    return { days, minutes, max: Math.max(30, ...minutes), total: minutes.reduce((a, b) => a + b, 0) };
  }, [sessions, today]);

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + space.xxl, paddingHorizontal: space.margin }}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Back" bg={colors.creamMid} onPress={() => router.back()} />
      </View>

      {/* you + Mochi */}
      <View style={styles.hero}>
        <Mochi size={140} mood="happy" listen pettable onPet={petMochi} />
        <AppText variant="title">{capyName}</AppText>
        <AppText variant="bodySm" color={colors.textMuted}>
          Level {level.level} · {level.title}
        </AppText>
        <View style={{ alignSelf: 'stretch', marginTop: space.sm }}>
          <ProgressBar value={level.progress} color={colors.orange} />
          <AppText variant="caption" color={colors.textSoft} center style={{ marginTop: 4 }}>
            {level.xpForNext - level.xpIntoLevel} XP to level {level.level + 1} · Bond {bond} 💗
          </AppText>
        </View>
      </View>

      {/* streaks */}
      <View style={styles.stats}>
        <Stat value={streaks.current} label="day streak" />
        <Stat value={streaks.best} label="best streak" />
        <Stat value={freezes} label="hot-spring days" />
      </View>
      <AppText variant="caption" color={colors.textSoft} center style={{ marginTop: 6 }}>
        Hot-spring days protect your streak if you miss a day. You earn one every 7 days.
      </AppText>

      {/* this week */}
      <SectionTitle right={<AppText variant="caption" color={colors.textSoft}>{week.total} min</AppText>}>Focus this week</SectionTitle>
      <View style={styles.card}>
        <View style={styles.bars}>
          {week.days.map((d, i) => (
            <View key={d} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.bar, { height: `${(week.minutes[i] / week.max) * 100}%`, backgroundColor: d === today ? colors.orange : colors.teal }]} />
              </View>
              <AppText variant="caption" color={d === today ? colors.text : colors.textSoft}>
                {fromDayKey(d).toLocaleDateString('en-US', { weekday: 'narrow' })}
              </AppText>
            </View>
          ))}
        </View>
      </View>

      {/* habits */}
      {habits.length > 0 && (
        <>
          <SectionTitle>Habits · last 30 days</SectionTitle>
          <View style={styles.card}>
            {habits.map((h, i) => {
              const c = consistency(h, completions);
              return (
                <View key={h.id} style={[styles.habitRow, i < habits.length - 1 && styles.divider]}>
                  <AppText style={{ fontSize: 20, lineHeight: 26 }}>{h.emoji}</AppText>
                  <View style={{ flex: 1, gap: 4 }}>
                    <AppText variant="bodySm" numberOfLines={1}>
                      {h.name}
                    </AppText>
                    <ProgressBar value={c} color={colors.green} height={6} />
                  </View>
                  <AppText variant="label" color={colors.textMuted} style={{ width: 44, textAlign: 'right' }}>
                    {Math.round(c * 100)}%
                  </AppText>
                </View>
              );
            })}
          </View>
        </>
      )}

      {/* friends */}
      <SectionTitle right={<AppText variant="caption" color={colors.textSoft}>{Object.keys(friends).length} of {FRIENDS.length}</AppText>}>Island friends</SectionTitle>
      <View style={styles.friends}>
        {FRIENDS.map((f) => {
          const found = !!friends[f.id];
          return (
            <View key={f.id} style={styles.friend}>
              <View style={[styles.friendArt, found && { borderColor: RARITY_COLOR[f.rarity] }]}>
                <Mochi size={64} accessory={f.accessory} colors={found ? f.colors : SHADOW} showOrange={false} still silhouette={!found} />
              </View>
              <AppText variant="caption" color={found ? colors.text : colors.textSoft} numberOfLines={1}>
                {found ? f.name.replace(' Capy', '') : '???'}
              </AppText>
            </View>
          );
        })}
      </View>
      <AppText variant="caption" color={colors.textSoft} center>
        Longer focus sessions attract friends more often.
      </AppText>

      {/* settings */}
      <SectionTitle>Settings</SectionTitle>
      <View style={styles.card}>
        <AppText variant="caption" color={colors.textMuted}>
          Your capybara's name
        </AppText>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 6 }}>
          <TextInput value={name} onChangeText={setName} maxLength={16} style={styles.input} />
          <PushButton
            label="Save"
            height={46}
            variant="cream"
            style={{ width: 96 }}
            onPress={() => {
              setCapyName(name);
              showToast('Saved');
            }}
          />
        </View>
        <View style={[styles.settingRow, { marginTop: space.md }]}>
          <AppText style={{ flex: 1 }}>Haptics</AppText>
          <Switch value={haptics} onValueChange={setHaptics} trackColor={{ false: colors.sandDeep, true: colors.tealDark }} thumbColor={colors.white} />
        </View>
        <View style={styles.settingRow}>
          <AppText style={{ flex: 1 }}>Start over</AppText>
          <PushButton label="Reset" height={40} variant="cream" style={{ width: 96 }} onPress={() => setConfirmReset(true)} />
        </View>
      </View>
      <AppText variant="caption" color={colors.textSoft} center style={{ marginTop: space.lg }}>
        Capy v2 · free forever · your data stays on this phone
      </AppText>

      <ActionSheet
        visible={confirmReset}
        title="Start over?"
        message="Habits, oranges, island and friends will be wiped. This can't be undone."
        onClose={() => setConfirmReset(false)}
        actions={[
          {
            label: 'Yes, reset everything',
            icon: 'restart',
            tone: 'danger',
            onPress: () => {
              resetProgress();
              router.replace('/onboarding');
            },
          },
          { label: 'Keep my island', icon: 'close', onPress: () => {} },
        ]}
      />
    </ScrollView>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <View style={styles.stat}>
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption" color={colors.textMuted} center>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { height: 56, justifyContent: 'center' },
  hero: { alignItems: 'center', gap: 2 },
  stats: { flexDirection: 'row', gap: 8, marginTop: space.xl },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: radius.md, backgroundColor: colors.cream },
  card: { backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.lg },
  bars: { flexDirection: 'row', height: 110, gap: 8 },
  barCol: { flex: 1, alignItems: 'center', gap: 6 },
  barTrack: { flex: 1, width: '100%', borderRadius: 8, backgroundColor: colors.creamLow, justifyContent: 'flex-end', overflow: 'hidden' },
  bar: { width: '100%', borderRadius: 8 },
  habitRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  friends: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: space.sm },
  friend: { width: '22.5%', alignItems: 'center', gap: 4 },
  friendArt: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: 'transparent' },
  input: { flex: 1, minWidth: 0, height: 46, borderRadius: radius.full, backgroundColor: colors.background, paddingHorizontal: 16, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  settingRow: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
});
