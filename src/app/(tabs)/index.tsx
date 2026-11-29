/**
 * ISLAND (home) — the living island + one "Today" sheet + one button.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useFocusEffect, useIsFocused } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useShallow } from 'zustand/react/shallow';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { useFx } from '@/components/fx/rewardFx';
import { Mochi } from '@/components/mochi/Mochi';
import { HabitRow } from '@/components/HabitRow';
import { IslandScene, ISLAND_ASPECT, timeOfDay } from '@/components/island/IslandScene';
import type { Mood } from '@/components/mochi/Mochi';
import { PushButton } from '@/components/PushButton';
import { SpeechBubble } from '@/components/SpeechBubble';
import { TopBar } from '@/components/TopBar';
import { ProgressRing } from '@/components/ui';
import { addDays, todayKey } from '@/lib/dates';
import { buildLineCtx, mochiSay, petLine } from '@/lib/mochiLines';
import { ActionSheet } from '@/components/ActionSheet';
import { getChallenge } from '@/data/challenges';
import { diaryFor } from '@/data/diary';
import { islandEvent } from '@/data/events';
import { getItem } from '@/data/items';
import { useToday } from '@/store/clock';
import { getFriend } from '@/data/friends';
import { QUESTIONS, questionFor } from '@/data/questions';
import { feedback } from '@/lib/feedback';
import type { QuestionAnswer } from '@/store/types';
import { mochiReact } from '@/store/mochiBus';
import { describeRepeat, habitStreak } from '@/lib/progress';
import { useHabitToggle } from '@/lib/useHabitToggle';
import { useDayHabits, useStreaks } from '@/store/selectors';
import { nextChapter } from '@/data/story';
import { storyProgress, useGameStore } from '@/store/useGameStore';
import { colors, radius, space, TAB_BAR_SPACE } from '@/theme';

export default function IslandHome() {
  const { width: screenW } = useWindowDimensions();
  const width = Math.min(screenW, 520);
  const insets = useSafeAreaInsets();

  const placed = useGameStore((s) => s.placed);
  const friends = useGameStore((s) => s.friends);
  const completions = useGameStore((s) => s.completions);
  const skips = useGameStore((s) => s.skips);
  const hasHabits = useGameStore((s) => s.habits.length > 0);
  const petMochi = useGameStore((s) => s.petMochi);
  const mail = useGameStore((s) => s.mail);
  const unread = mail.filter((m) => !m.opened).length;
  const answers = useGameStore((s) => s.answers);
  const awayToday = useGameStore((s) => s.awayToday);
  const diaryClosed = useGameStore((s) => s.diaryClosedDay === todayKey());
  const [askOpen, setAskOpen] = useState(false);
  const challenge = useGameStore((s) => s.challenge);
  const challengeDef = challenge ? getChallenge(challenge.id) : undefined;
  const stage = useGameStore((s) => s.storyStage);
  const progressNums = useGameStore(useShallow((s) => storyProgress(s)));
  const next = nextChapter(stage);
  const activeDays = progressNums.activeDays;
  const today = useDayHabits();
  const streaks = useStreaks();
  const toggle = useHabitToggle();
  const time = timeOfDay();

  const friendIds = useMemo(() => Object.keys(friends), [friends]);
  const dayKey = useToday();
  const startedDay = useGameStore((s) => s.startedDay);
  const event = useMemo(() => islandEvent(dayKey, startedDay), [dayKey, startedDay]);
  const capyNameShort = useGameStore((s) => s.capyName);
  const night = time !== 'day';
  const answeredToday = answers.some((a) => a.day === todayKey());
  const question = useMemo(
    () => questionFor(Number(todayKey().replace(/-/g, '')), night, answers.map((a) => a.qid)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [night, answers.length],
  );
  const diary = useMemo(
    () =>
      diaryFor(todayKey(), {
        stage,
        friendNames: friendIds.map((id) => getFriend(id)?.name).filter((n): n is string => !!n),
        daysAway: awayToday,
        hasItems: placed.length > 0,
      }),
    [stage, friendIds, awayToday, placed.length],
  );
  const allDone = today.total > 0 && today.doneCount === today.total;
  const mood: Mood = time === 'night' ? (allDone ? 'asleep' : 'sleepy') : allDone ? 'cozy' : stage === 0 ? 'thinking' : 'neutral';

  // Up to 3 habits: unfinished first
  const shown = useMemo(() => {
    const visible = today.open.filter((h) => !today.skipIds.includes(h.id));
    return [...visible].sort((a, b) => Number(today.doneIds.includes(a.id)) - Number(today.doneIds.includes(b.id))).slice(0, 3);
  }, [today]);

  // Mochi says one line when you arrive, then it fades away
  const [line, setLine] = useState<string | null>(null);
  // A chapter unlocked? Play its little cutscene once you're back on the island.
  const focused = useIsFocused();
  const pending = useGameStore((s) => s.pendingChapter);
  // Moments never stack: wait until celebrations and flying oranges are done.
  const busy = useFx((s) => s.celebration !== null || s.flights.length > 0);
  useEffect(() => {
    if (focused) useGameStore.getState().advanceStory();
  }, [progressNums, focused]);
  // a friend who arrived but was never met (app closed on the reward screen)
  const pendingFriend = useGameStore((s) => s.pendingFriend);
  useEffect(() => {
    if (!pendingFriend || pending !== null || !focused || busy) return;
    const t = setTimeout(() => router.push('/friend-reveal'), 1200);
    return () => clearTimeout(t);
  }, [pendingFriend, pending, focused, busy]);
  useEffect(() => {
    if (pending === null || !focused || busy) return;
    const t = setTimeout(() => router.push('/story'), 1800);
    return () => clearTimeout(t);
  }, [pending, focused, busy]);

  // ── Mochi talks: a line when you arrive, a new one when you tap him ──
  const awayRef = useRef(0);
  const lineTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const say = useCallback((text: string, ms = 6500) => {
    setLine(text);
    clearTimeout(lineTimer.current);
    lineTimer.current = setTimeout(() => setLine(null), ms);
  }, []);
  useEffect(() => () => clearTimeout(lineTimer.current), []);

  const contextLine = useCallback(
    (daysAway: number) => {
      const s = useGameStore.getState();
      const ctx = buildLineCtx({
        time: timeOfDay(),
        stage: s.storyStage,
        openHabits: today.open.filter((h) => !today.doneIds.includes(h.id) && !today.skipIds.includes(h.id)).map((h) => h.name),
        total: today.total,
        doneCount: today.doneCount,
        streak: streaks.current,
        best: streaks.best,
        daysAway,
        freezeNotice: s.freezeNotice,
        hasHabits: s.habits.length > 0,
        friendIds: Object.keys(s.friends),
        sessions: s.sessions,
        today: todayKey(),
        petToday: s.lastPetDay === todayKey(),
        unreadMail: s.mail.filter((m) => !m.opened).length,
        callback: ripeCallback(s.answers),
        wish: s.wish ? getItem(s.wish.itemId)?.name : undefined,
        eventLine: event && !s.recentLines.includes(`event-${event.id}`) ? { id: event.id, text: event.line } : undefined,
      });
      const picked = mochiSay(ctx, s.recentLines);
      s.rememberLine(picked.id);
      if (picked.id.startsWith('freeze')) s.clearFreezeNotice();
      if (picked.id === 'callback' && ctx.callback) s.markCalledBack(ctx.callback.qid);
      if (picked.id === 'event' && event) s.rememberLine(`event-${event.id}`);
      return picked.text;
    },
    [today, streaks, event],
  );

  useFocusEffect(
    useCallback(() => {
      const s = useGameStore.getState();
      const away = s.markSeen();
      s.deliverMail(); // a postcard arrives the morning after any day you did something
      s.refreshWish();
      if (away > 0) awayRef.current = away;
      const firstHelloToday = s.greetedDay !== todayKey();
      if (firstHelloToday) s.markGreeted();
      const t = setTimeout(() => {
        // the first hello of the day after time away gets a happy little welcome
        if (firstHelloToday && awayRef.current >= 1) mochiReact(awayRef.current >= 2 ? 'excited' : 'happy');
        say(contextLine(firstHelloToday ? awayRef.current : 0));
        awayRef.current = 0;
      }, 700);
      return () => clearTimeout(t);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []),
  );

  const onPet = useCallback(() => {
    petMochi();
    const s = useGameStore.getState();
    // first tap: something about right now; taps while he's talking: a playful line
    const picked = line ? petLine(s.recentLines) : { id: '', text: contextLine(0) };
    if (picked.id) s.rememberLine(picked.id);
    say(picked.text, 5000);
  }, [line, petMochi, contextLine, say]);

  const islandH = width / ISLAND_ASPECT;

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE + insets.bottom, alignItems: 'center' }} showsVerticalScrollIndicator={false}>
      <View style={{ width, height: islandH }}>
        <IslandScene width={width} placed={placed} friendIds={friendIds} mochiMood={mood} warmth={today.progress} time={time} stage={stage} event={event?.decor} onMochiPet={onPet} tally={activeDays} mailbox={mail.length === 0 ? 'none' : unread > 0 ? 'unread' : 'empty'} onMailbox={() => router.push(unread > 0 ? '/postcard' : '/journey')}>
          {line && <SpeechBubble text={line} left={width * 0.66} top={islandH * 0.27} maxWidth={width * 0.32} />}
        </IslandScene>
        <View style={[styles.topBar, { top: insets.top }]}>
          <TopBar light />
        </View>
        {next && (
          <Pressable accessibilityRole="button" onPress={() => router.push('/journey')} style={styles.chapter}>
            <AppText variant="caption" color={colors.orangeText}>
              CH. {next.n} · {next.title.toUpperCase()}
            </AppText>
            <View style={styles.chapterRow}>
              <AppText variant="label" style={{ flexShrink: 1 }}>
                {next.goal}
              </AppText>
              <AppText variant="label" color={colors.textMuted}>
                {next.progress(progressNums).join('/')}
              </AppText>
            </View>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" onPress={() => router.push('/decorate')} style={styles.decorate}>
          <MaterialCommunityIcons name="brush-variant" size={18} color={colors.text} />
          <AppText variant="label">Decorate</AppText>
        </Pressable>
      </View>

      <ActionSheet visible={askOpen} title={question.q} onClose={() => setAskOpen(false)}>
        {question.answers.map((a) => (
          <Pressable
            key={a.label}
            accessibilityRole="button"
            style={({ pressed }) => [styles.answer, pressed && { backgroundColor: colors.creamMid }]}
            onPress={() => {
              useGameStore.getState().answerQuestion(question.id, a.label);
              setAskOpen(false);
              feedback.tap();
              setTimeout(() => {
                mochiReact('happy');
                say(a.reply, 6000);
              }, 350);
            }}
          >
            <AppText>{a.label}</AppText>
          </Pressable>
        ))}
      </ActionSheet>

      {/* Today sheet */}
      <View style={[styles.sheet, { width }]}>
        <View style={styles.sheetHeader}>
          <AppText variant="title">Today</AppText>
          {today.total > 0 && (
            <View style={styles.progress}>
              <ProgressRing value={today.progress} size={26} stroke={4} color={colors.green} />
              <AppText variant="label" color={colors.textMuted}>
                {today.doneCount} of {today.total}
              </AppText>
            </View>
          )}
        </View>

        {/* while you were away: what Mochi did (first open of the day) */}
        {awayToday > 0 && !diaryClosed && (
          <Animated.View entering={FadeInDown.duration(450)} style={styles.diary}>
            <View style={styles.diaryHead}>
              <AppText variant="caption" color={colors.orangeText}>
                WHILE YOU WERE AWAY
              </AppText>
              <Pressable hitSlop={10} accessibilityLabel="Close" onPress={() => useGameStore.getState().closeDiary()}>
                <MaterialCommunityIcons name="close" size={18} color={colors.textMuted} />
              </Pressable>
            </View>
            {diary.map((d, i) => (
              <View key={i} style={styles.diaryRow}>
                <AppText variant="caption" color={colors.textMuted} style={{ width: 64 }}>
                  {d.when}
                </AppText>
                <AppText variant="bodySm" style={{ flex: 1 }}>
                  {d.text}
                </AppText>
              </View>
            ))}
          </Animated.View>
        )}

        {/* daily challenge */}
        {hasHabits && challengeDef && (
          <View style={[styles.challenge, challenge?.done && styles.challengeDone]}>
            <View style={[styles.challengeIcon, challenge?.done && { backgroundColor: colors.green }]}>
              <MaterialCommunityIcons name={challenge?.done ? 'check-bold' : 'flag-variant-outline'} size={18} color={challenge?.done ? colors.white : colors.orangeText} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" color={colors.orangeText}>
                {challenge?.done ? 'CHALLENGE DONE' : "TODAY'S CHALLENGE"}
              </AppText>
              <AppText variant="label" style={challenge?.done ? { textDecorationLine: 'line-through', color: colors.textSoft } : undefined}>
                {challengeDef.title}
              </AppText>
              {!challenge?.done && (
                <AppText variant="caption" color={colors.textMuted}>
                  {challengeDef.hint}
                </AppText>
              )}
            </View>
            <AppText variant="label" color={challenge?.done ? colors.textSoft : colors.orangeText}>
              +{challengeDef.reward}
            </AppText>
          </View>
        )}

        {/* one gentle question a day */}
        {hasHabits && !answeredToday && (
          <Pressable accessibilityRole="button" onPress={() => setAskOpen(true)} style={styles.ask}>
            <Mochi size={40} mood="curious" still />
            <View style={{ flex: 1 }}>
              <AppText variant="label">{capyNameShort} wants to ask you something</AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {question.night ? 'A little night question' : 'Just a small one'}
              </AppText>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textMuted} />
          </Pressable>
        )}

        {!hasHabits ? (
          <Pressable style={styles.empty} onPress={() => router.push('/habit-editor')}>
            <MaterialCommunityIcons name="sprout" size={28} color={colors.green} />
            <AppText variant="bodySm" color={colors.textMuted} center>
              Nothing growing yet. Tap to plant your first habit.
            </AppText>
          </Pressable>
        ) : allDone ? (
          <View style={styles.empty}>
            <Mochi size={84} mood="cozy" showOrange idle />
            <AppText variant="label" center>
              All done. Now we do nothing, on purpose.
            </AppText>
            <AppText variant="caption" color={colors.textMuted} center>
              {today.doneCount} small {today.doneCount === 1 ? 'thing' : 'things'} today. The spring felt every one.
            </AppText>
          </View>
        ) : (
          <View>
            {shown.map((h, i) => {
              const st = habitStreak(h, completions, skips);
              return (
                <HabitRow
                  key={h.id}
                  habit={h}
                  done={today.doneIds.includes(h.id)}
                  meta={`${describeRepeat(h)}${st.count > 1 ? ` · ♨ ${st.count}${st.unit === 'week' ? 'w' : ''}` : ''}`}
                  onToggle={toggle}
                  last={i === shown.length - 1}
                />
              );
            })}
            {today.open.length > 3 && (
              <Pressable onPress={() => router.navigate('/habits')} style={styles.seeAll} accessibilityRole="link">
                <AppText variant="label" color={colors.orangeText}>
                  See all {today.open.length} habits
                </AppText>
              </Pressable>
            )}
          </View>
        )}

        <PushButton label="Start focus" icon="timer-outline" onPress={() => router.navigate('/focus')} style={{ marginTop: space.lg }} />
      </View>
    </ScrollView>
  );
}

/** An answer from 2+ days ago that Mochi hasn't brought up yet. */
function ripeCallback(answers: QuestionAnswer[]): { qid: string; text: string } | undefined {
  const cutoff = addDays(todayKey(), -2);
  const a = answers.find((x) => !x.calledBack && x.day <= cutoff);
  if (!a) return undefined;
  const ans = QUESTIONS.find((q) => q.id === a.qid)?.answers.find((x) => x.label === a.label);
  return ans ? { qid: a.qid, text: ans.later } : undefined;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: { position: 'absolute', left: space.margin, right: space.margin },
  diary: { marginBottom: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: colors.creamLow, borderWidth: 1, borderColor: colors.border, gap: 6 },
  diaryHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  diaryRow: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  challenge: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.sm, padding: space.sm, paddingRight: space.md, borderRadius: radius.md, backgroundColor: colors.orangeSoft, borderWidth: 1, borderColor: colors.border },
  challengeDone: { backgroundColor: colors.cream, borderColor: colors.border },
  challengeIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.creamMid, alignItems: 'center', justifyContent: 'center' },
  ask: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.md, padding: space.sm, paddingRight: space.md, borderRadius: radius.md, backgroundColor: colors.cream, borderWidth: 1, borderColor: colors.border },
  answer: { height: 52, justifyContent: 'center', paddingHorizontal: space.md, borderRadius: radius.sm },
  chapter: {
    position: 'absolute',
    left: space.margin,
    bottom: 40,
    maxWidth: '62%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: colors.cream,
    gap: 2,
  },
  chapterRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  decorate: {
    position: 'absolute',
    right: space.margin,
    bottom: 40,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    backgroundColor: colors.cream,
  },
  sheet: {
    marginTop: -24,
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: space.margin,
    paddingTop: space.lg,
  },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.sm },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  empty: { alignItems: 'center', gap: 6, paddingVertical: space.xl, paddingHorizontal: space.lg },
  seeAll: { paddingVertical: 12, alignItems: 'center' },
});
