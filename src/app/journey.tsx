/**
 * JOURNEY — you and Mochi: level, streaks, this week, habits, friends, settings.
 * Everything "numbers" lives here, one tap away from the calm home screen.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import { useShallow } from 'zustand/react/shallow';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ActionSheet } from '@/components/ActionSheet';
import { AppText } from '@/components/AppText';
import { Mochi } from '@/components/mochi/Mochi';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { Chip, IconButton, ProgressBar, SectionTitle } from '@/components/ui';
import { HabitArt } from '@/components/HabitArt';
import { Heatmap } from '@/components/Heatmap';
import { FRIENDS } from '@/data/friends';
import { CHAPTERS } from '@/data/story';
import { exportBackup, importBackup } from '@/lib/backup';
import { askPermission, cancelFocusDone, scheduleDailyReminder } from '@/lib/reminders';
import { setThemePref, themePref } from '@/theme/mode';
import { addDays, fromDayKey, todayKey } from '@/lib/dates';
import { consistency } from '@/lib/progress';
import { useLevel, useStreaks } from '@/store/selectors';
import { storyProgress, useGameStore } from '@/store/useGameStore';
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
  const { setCapyName, setHaptics, setSound, setAmbient, resetProgress, petMochi } = useGameStore.getState();
  const sound = useGameStore((s) => s.sound);
  const ambient = useGameStore((s) => s.ambient);
  const reminderHour = useGameStore((s) => s.reminderHour);
  const stage = useGameStore((s) => s.storyStage);
  const mail = useGameStore((s) => s.mail);
  const lastBackupDay = useGameStore((s) => s.lastBackupDay);
  const breaks = useGameStore((s) => s.breaks);
  const breakMinutes = useGameStore((s) => s.breakMinutes);
  const sessionsAll = useGameStore((s) => s.sessions);
  const dayLevel = useCallback(
    (d: string) => {
      const checks = (completions[d] ?? []).length;
      const focus = sessionsAll.filter((x) => x.day === d && x.completed).reduce((n, x) => n + x.minutes, 0);
      const total = Math.max(1, habits.length);
      return Math.min(1, checks / total + focus / 60);
    },
    [completions, sessionsAll, habits.length],
  );
  const progressNums = useGameStore(useShallow((s) => storyProgress(s)));
  const chooseReminder = async (hour: number | null) => {
    if (hour !== null && !(await askPermission())) {
      showToast(Platform.OS === 'web' ? 'I can only tap your shoulder from the phone app.' : 'Let me send notes first: Settings → Notifications.');
      return;
    }
    useGameStore.getState().setReminderHour(hour);
    scheduleDailyReminder(hour, capyName);
    showToast(hour === null ? 'Okay. No notes from me.' : "See you then. I'll be here.");
  };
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
            {level.xpForNext - level.xpIntoLevel} warmth to the next title · {bondLabel(bond)}
          </AppText>
        </View>
      </View>

      {/* streaks */}
      <View style={styles.stats}>
        <Stat value={streaks.current} label="day streak" />
        <Stat value={streaks.best} label="best streak" />
        <Stat value={freezes} label="warm days saved" />
      </View>
      <AppText variant="caption" color={colors.textSoft} center style={{ marginTop: 6 }}>
        Miss a day? I'll keep the spring warm for you. I find a new warm day every 7 days.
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
          <SectionTitle>Your calendar</SectionTitle>
          <View style={[styles.card, { marginBottom: space.lg }]}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <Heatmap weeks={20} level={dayLevel} color={colors.orange} />
            </ScrollView>
            <AppText variant="caption" color={colors.textMuted} style={{ marginTop: 8 }}>
              Darker = more small things done that day.
            </AppText>
          </View>

          <SectionTitle>Habits · last 30 days</SectionTitle>
          <View style={styles.card}>
            {habits.map((h, i) => {
              const c = consistency(h, completions);
              return (
                <Pressable
                  key={h.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${h.name} stats`}
                  onPress={() => router.push({ pathname: '/habit-stats', params: { id: h.id } })}
                  style={[styles.habitRow, i < habits.length - 1 && styles.divider]}
                >
                  <HabitArt name={h.name} emoji={h.emoji} tint={h.tint} size={36} />
                  <View style={{ flex: 1, gap: 4 }}>
                    <AppText variant="bodySm" numberOfLines={1}>
                      {h.name}
                    </AppText>
                    <ProgressBar value={c} color={colors.green} height={6} />
                  </View>
                  <AppText variant="label" color={colors.textMuted} style={{ width: 44, textAlign: 'right' }}>
                    {Math.round(c * 100)}%
                  </AppText>
                  <MaterialCommunityIcons name="chevron-right" size={18} color={colors.textSoft} />
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      {/* story */}
      <SectionTitle right={<AppText variant="caption" color={colors.textSoft}>{stage} of {CHAPTERS.length}</AppText>}>The story so far</SectionTitle>
      <View style={[styles.card, { paddingVertical: space.sm, marginBottom: space.lg }]}>
        {CHAPTERS.map((c, i) => {
          const unlocked = c.n <= stage;
          const isNext = c.n === stage + 1;
          return (
            <Pressable
              key={c.n}
              disabled={!unlocked}
              onPress={() => router.push({ pathname: '/story', params: { chapter: String(c.n) } })}
              accessibilityRole="button"
              accessibilityLabel={unlocked ? `Replay chapter ${c.n}, ${c.title}` : `Chapter ${c.n}, locked`}
              style={[styles.habitRow, i < CHAPTERS.length - 1 && styles.divider]}
            >
              <View style={[styles.chapterNum, unlocked && { backgroundColor: colors.orange }]}>
                <AppText variant="label" color={unlocked ? colors.white : colors.textSoft}>
                  {c.n}
                </AppText>
              </View>
              <View style={{ flex: 1 }}>
                <AppText variant="label" color={unlocked || isNext ? colors.text : colors.textSoft}>
                  {unlocked || isNext ? c.title : '???'}
                </AppText>
                <AppText variant="caption" color={colors.textMuted}>
                  {unlocked ? c.reveal : isNext ? `${c.goal} · ${c.progress(progressNums).join('/')}` : 'Not yet. Soon, maybe.'}
                </AppText>
              </View>
              {unlocked && <MaterialCommunityIcons name="play-circle-outline" size={22} color={colors.orangeText} />}
            </Pressable>
          );
        })}
      </View>

      {/* postcards album */}
      <SectionTitle right={<AppText variant="caption" color={colors.textSoft}>{mail.length}</AppText>}>Postcards</SectionTitle>
      <View style={[styles.card, { paddingVertical: space.sm, marginBottom: space.lg }]}>
        {mail.length === 0 ? (
          <AppText variant="bodySm" color={colors.textMuted} style={{ paddingVertical: space.sm }}>
            Nothing yet. Do one small thing today, and check the mailbox tomorrow morning.
          </AppText>
        ) : (
          [...mail].reverse().map((m, i) => (
            <Pressable
              key={m.id}
              onPress={() => router.push({ pathname: '/postcard', params: { id: m.id } })}
              accessibilityRole="button"
              style={[styles.habitRow, i < mail.length - 1 && styles.divider]}
            >
              <MaterialCommunityIcons name={m.opened ? 'email-open-outline' : 'email-outline'} size={22} color={m.opened ? colors.textMuted : colors.orangeText} />
              <View style={{ flex: 1 }}>
                <AppText variant="label">From {m.from}</AppText>
                <AppText variant="caption" color={colors.textMuted} numberOfLines={1}>
                  {m.text.split('\n').slice(-2, -1)[0] ?? m.text}
                </AppText>
              </View>
              {m.gift && <MaterialCommunityIcons name="gift-outline" size={18} color={colors.orangeText} />}
            </Pressable>
          ))
        )}
      </View>

      {/* friends */}
      <SectionTitle right={<AppText variant="caption" color={colors.textSoft}>{Object.keys(friends).length} of {FRIENDS.length}</AppText>}>Island friends</SectionTitle>
      <View style={styles.friends}>
        {FRIENDS.map((f) => {
          const found = !!friends[f.id];
          return (
            <View key={f.id} style={styles.friend}>
              <View style={[styles.friendArt, found && { borderColor: colors.orange }]}>
                <Mochi size={64} accessory={f.accessory} colors={found ? f.colors : SHADOW} showOrange={false} still silhouette={!found} />
              </View>
              <AppText variant="caption" color={found ? colors.text : colors.textSoft} numberOfLines={1}>
                {found ? f.name : '???'}
              </AppText>
            </View>
          );
        })}
      </View>
      <AppText variant="caption" color={colors.textSoft} center>
        Friends notice long, quiet steam.
      </AppText>

      {/* settings */}
      {/* backup */}
      <SectionTitle>Keep your island safe</SectionTitle>
      <View style={[styles.card, { gap: space.sm, marginBottom: space.lg }]}>
        <AppText variant="bodySm" color={colors.textMuted}>
          Everything lives on this phone. Save a backup file (to Drive, or send it to yourself) so a new phone gets the same island.
        </AppText>
        <AppText variant="caption" color={colors.textSoft}>
          {lastBackupDay ? `Last backup: ${lastBackupDay}` : 'No backup yet'}
        </AppText>
        <View style={{ flexDirection: 'row', gap: space.sm }}>
          <PushButton
            label="Back up"
            icon="tray-arrow-up"
            variant="teal"
            height={48}
            style={{ flex: 1 }}
            onPress={async () => {
              const r = await exportBackup();
              if (r.message) showToast(r.message);
            }}
          />
          <PushButton
            label="Restore"
            icon="tray-arrow-down"
            variant="cream"
            height={48}
            style={{ flex: 1 }}
            onPress={async () => {
              const r = await importBackup();
              if (r.message) showToast(r.message);
            }}
          />
        </View>
      </View>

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
              showToast(`${name.trim() || 'Mochi'}. I like it. It sounds warm.`);
            }}
          />
        </View>
        <View style={[styles.settingRow, { marginTop: space.md }]}>
          <AppText style={{ flex: 1 }}>Haptics</AppText>
          <Switch value={haptics} onValueChange={setHaptics} trackColor={{ false: colors.sandDeep, true: colors.tealDark }} thumbColor={colors.white} />
        </View>
        <View style={styles.settingRow}>
          <AppText style={{ flex: 1 }}>Sounds</AppText>
          <Switch value={sound} onValueChange={setSound} trackColor={{ false: colors.sandDeep, true: colors.tealDark }} thumbColor={colors.white} />
        </View>
        <View style={styles.settingRow}>
          <AppText style={{ flex: 1 }}>Rain while focusing</AppText>
          <Switch value={ambient} onValueChange={setAmbient} trackColor={{ false: colors.sandDeep, true: colors.tealDark }} thumbColor={colors.white} />
        </View>
        <View style={[styles.settingRow, { flexWrap: 'wrap', paddingVertical: 8 }]}>
          <View style={{ flex: 1, minWidth: 140 }}>
            <AppText>Daily nudge</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              One gentle note from {capyName}
            </AppText>
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {REMINDER_OPTIONS.map((o) => (
              <Chip key={o.label} label={o.label} active={reminderHour === o.hour} onPress={() => chooseReminder(o.hour)} />
            ))}
          </View>
        </View>
        <View style={styles.settingRow}>
          <View style={{ flex: 1 }}>
            <AppText>Breaks after focus</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              Pomodoro style: offer a {breakMinutes}-minute rest
            </AppText>
          </View>
          <Switch value={breaks} onValueChange={(on) => useGameStore.getState().setBreaks(on)} trackColor={{ false: colors.sandDeep, true: colors.tealDark }} thumbColor={colors.white} />
        </View>
        {breaks && (
          <View style={[styles.settingRow, { gap: 6 }]}>
            <AppText style={{ flex: 1 }}>Break length</AppText>
            {[5, 10, 15].map((m) => (
              <Chip key={m} label={`${m} min`} active={breakMinutes === m} onPress={() => useGameStore.getState().setBreakMinutes(m)} />
            ))}
          </View>
        )}
        <View style={[styles.settingRow, { gap: 6 }]}>
          <AppText style={{ flex: 1 }}>Look</AppText>
          {(['system', 'light', 'dark'] as const).map((t) => (
            <Chip key={t} label={t === 'system' ? 'Auto' : t === 'light' ? 'Light' : 'Dark'} active={themePref === t} onPress={async () => {
                if (t === themePref) return;
                const restarted = await setThemePref(t);
                if (!restarted) showToast('Saved. Close and reopen Capy to see it.');
              }} />
          ))}
        </View>
        <View style={styles.settingRow}>
          <AppText style={{ flex: 1 }}>Start over</AppText>
          <PushButton label="Reset" height={40} variant="cream" style={{ width: 96 }} onPress={() => setConfirmReset(true)} />
        </View>
      </View>
      <AppText variant="caption" color={colors.textSoft} center style={{ marginTop: space.lg }}>
        Capy v3 · free forever · your data stays on this phone
      </AppText>

      <ActionSheet
        visible={confirmReset}
        title="Start over?"
        message="This washes everything away: habits, oranges, island, friends. Even me. No undo."
        onClose={() => setConfirmReset(false)}
        actions={[
          {
            label: 'Yes, reset everything',
            icon: 'restart',
            tone: 'danger',
            onPress: () => {
              resetProgress();
              scheduleDailyReminder(null, '');
              cancelFocusDone();
              router.replace('/onboarding');
            },
          },
          { label: 'Keep my island', icon: 'close', onPress: () => {} },
        ]}
      />
    </ScrollView>
  );
}

/** Petting Mochi on different days builds your bond. */
function bondLabel(bond: number) {
  if (bond >= 30) return 'Best friends';
  if (bond >= 14) return 'Close friends';
  if (bond >= 7) return 'Friends';
  if (bond >= 1) return 'Getting to know you';
  return 'Just met';
}

const REMINDER_OPTIONS = [
  { label: 'Off', hour: null },
  { label: '9am', hour: 9 },
  { label: '1pm', hour: 13 },
  { label: '7pm', hour: 19 },
];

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
  card: { backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.lg, borderWidth: 1, borderColor: colors.border },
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
  chapterNum: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.creamMid, alignItems: 'center', justifyContent: 'center' },
  settingRow: { flexDirection: 'row', alignItems: 'center', minHeight: 52 },
});
