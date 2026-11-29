/**
 * STORY — a short cutscene when a chapter unlocks (or replayed from the Journey).
 *
 *   beats "before" → the island as it was;  last beat "after" → it grows (soft crossfade
 *   + sparkles + chime);  then the chapter card with its orange reward.
 *   The island only really grows (and the oranges are paid) when you close the cutscene.
 *
 *   /story            → plays the pending chapter
 *   /story?chapter=3  → replays chapter 3 (no reward)
 */
import { router, useLocalSearchParams } from 'expo-router';
import { memo, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { IslandScene, ISLAND_ASPECT, timeOfDay, type TimeOfDay } from '@/components/island/IslandScene';
import type { Mood } from '@/components/mochi/Mochi';
import { Particles } from '@/components/mochi/Particles';
import { PushButton } from '@/components/PushButton';
import { getFriend } from '@/data/friends';
import { CHAPTERS } from '@/data/story';
import { daysBetween, todayKey } from '@/lib/dates';
import { activeDaySet } from '@/lib/progress';
import { feedback } from '@/lib/feedback';
import { playSound } from '@/lib/sound';
import { mochiReact } from '@/store/mochiBus';
import type { PlacedItem } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, softShadow, space } from '@/theme';

const NONE: string[] = [];
const NO_ITEMS: PlacedItem[] = [];

export default function StoryScreen() {
  const params = useLocalSearchParams<{ chapter?: string }>();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const pending = useGameStore((s) => s.pendingChapter);
  const capyName = useGameStore((s) => s.capyName);
  const placed = useGameStore((s) => s.placed);
  const friends = useGameStore((s) => s.friends);
  const friendIds = useMemo(() => Object.keys(friends), [friends]);

  const replay = params.chapter != null;
  const completions = useGameStore((s) => s.completions);
  const sessions = useGameStore((s) => s.sessions);
  const habits = useGameStore((s) => s.habits);
  // newest friend (for chapter 4), "never missed a day" (chapter 5) and the festival recap (chapter 6)
  const newestFriend = useMemo(() => {
    const id = Object.entries(friends).sort((a, b) => String(b[1]).localeCompare(String(a[1])))[0]?.[0];
    return (id && getFriend(id)?.name) || 'A friend';
  }, [friends]);
  const { perfect, recap } = useMemo(() => {
    const active = [...activeDaySet(completions, sessions.filter((x) => x.completed).map((x) => x.day), [])].sort();
    const first = active[0];
    const span = first ? daysBetween(first, todayKey()) : 0;
    const counts: Record<string, number> = {};
    for (const ids of Object.values(completions)) for (const id of ids) counts[id] = (counts[id] ?? 0) + 1;
    const [topId, topCount] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] ?? [];
    const minutes = sessions.reduce((n, x) => n + x.minutes, 0);
    return {
      perfect: span > 0 && active.filter((d) => d < todayKey()).length >= span,
      recap: [
        topId ? `You did ${habits.find((h) => h.id === topId)?.name ?? 'a habit'} ${topCount} times.` : null,
        `You sat still for ${minutes} minutes. ${minutes > 600 ? 'Longer than I\'ve ever stayed awake.' : 'Very supportive stillness.'}`,
        `You came back on ${active.length} different days. I have the post to prove it.`,
      ].filter(Boolean) as string[],
    };
  }, [completions, sessions, habits]);
  const [n] = useState(() => (replay ? Number(params.chapter) : pending));
  const chapter = CHAPTERS.find((c) => c.n === n);

  const [beat, setBeat] = useState(0);
  const [typing, setTyping] = useState(true);
  const [skipTyping, setSkipTyping] = useState(0);
  const [done, setDone] = useState(false);

  const width = Math.min(screenW, 520);
  const islandW = Math.min(width, screenH * 0.5 * ISLAND_ASPECT);
  // Lanterns glow at dusk in their own chapter, whatever the real clock says
  const [time] = useState<TimeOfDay>(() => (chapter?.n === 5 ? 'evening' : timeOfDay()));

  const close = () => {
    if (!replay) useGameStore.getState().completeChapter();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      closeRef.current();
      return true;
    });
    return () => sub.remove();
  }, []);

  // crossfade the island to its new stage on the "after" beat
  const grown = useSharedValue(0);
  const isAfter = chapter?.beats[beat]?.scene === 'after';
  const [sparkle, setSparkle] = useState(0);
  const firedAfter = useRef(false);
  useEffect(() => {
    if (!isAfter || firedAfter.current) return;
    firedAfter.current = true;
    grown.value = withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) });
    playSound('chime');
    feedback.success();
    setSparkle(Date.now());
    setTimeout(() => mochiReact('excited'), 900);
  }, [isAfter, grown]);
  // fade the old island OUT while the new one fades in, so you never see two Mochis at once
  const beforeStyle = useAnimatedStyle(() => ({ opacity: 1 - grown.value }));
  const afterStyle = useAnimatedStyle(() => ({ opacity: grown.value }));

  if (!chapter) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <PushButton label="Back to the island" onPress={close} />
      </View>
    );
  }

  const advance = () => {
    if (typing) {
      setSkipTyping((x) => x + 1);
      return;
    }
    feedback.tap();
    if (beat < chapter.beats.length - 1) {
      setTyping(true);
      setBeat(beat + 1);
    } else {
      setDone(true);
      if (!replay) playSound('levelup');
    }
  };

  const current = chapter.beats[beat];
  const lineFor = (b: (typeof chapter.beats)[number]) => (perfect && b.perfectText ? b.perfectText : b.text).replace('{friend}', newestFriend);
  const before = chapter.n - 1;
  const islandH = islandW / ISLAND_ASPECT;

  return (
    <Pressable style={[styles.root, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]} onPress={done ? undefined : advance} accessibilityHint="Tap to continue the story">
      <Animated.View entering={FadeIn.duration(600)} style={styles.header}>
        <AppText variant="caption" color={colors.orangeText}>
          CHAPTER {chapter.n}
        </AppText>
        <AppText variant="title">{chapter.title}</AppText>
      </Animated.View>

      <View style={{ width: islandW, height: islandH }} pointerEvents="none">
        <View style={[styles.islandWrap, StyleSheet.absoluteFill]}>
          <Animated.View style={[StyleSheet.absoluteFill, beforeStyle]}>
            <Scene width={islandW} placed={before >= 3 ? placed : NO_ITEMS} friendIds={before >= 4 ? friendIds : NONE} stage={before} mood={isAfter || done ? 'neutral' : current.mood} warmth={0.4} time={time} />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, afterStyle]}>
            <Scene width={islandW} placed={chapter.n >= 3 ? placed : NO_ITEMS} friendIds={chapter.n >= 4 ? friendIds : NONE} stage={chapter.n} mood={isAfter || done ? current.mood : 'neutral'} warmth={0.8} time={time} />
          </Animated.View>
        </View>
        {sparkle > 0 && <Particles key={sparkle} kind="sparkle" size={islandW} />}
      </View>

      {!done ? (
        <View style={styles.bubble}>
          <AppText variant="caption" color={colors.textMuted}>
            {capyName.toUpperCase()}
          </AppText>
          <Typewriter key={beat} text={lineFor(current)} skip={skipTyping} onDone={() => setTyping(false)} />
          <View style={styles.beatRow}>
            {chapter.beats.map((_, i) => (
              <View key={i} style={[styles.beatDot, i <= beat && { backgroundColor: colors.orange }]} />
            ))}
            <View style={{ flex: 1 }} />
            <AppText variant="caption" color={colors.textMuted}>
              {typing ? '' : 'tap to continue'}
            </AppText>
          </View>
        </View>
      ) : (
        <Animated.View entering={FadeInDown.duration(500).easing(Easing.out(Easing.cubic))} style={styles.card}>
          <AppText variant="headline" center>
            {chapter.reveal}
          </AppText>
          {chapter.n === 6 &&
            recap.map((r, i) => (
              <Animated.View key={i} entering={FadeInDown.delay(400 + i * 500).duration(500)}>
                <AppText variant="bodySm" center>
                  {r}
                </AppText>
              </Animated.View>
            ))}
          {!replay && (
            <AppText variant="title" color={colors.orangeText} center>
              +{chapter.reward} 🍊
            </AppText>
          )}
          <PushButton label={replay ? 'Close' : 'Back to the island'} onPress={close} style={{ alignSelf: 'stretch' }} />
        </Animated.View>
      )}
    </Pressable>
  );
}

/** The island inside a cutscene: memoized so the typewriter never re-renders it. */
const Scene = memo(function Scene(p: { width: number; placed: PlacedItem[]; friendIds: string[]; stage: number; mood: Mood; warmth: number; time: TimeOfDay }) {
  return <IslandScene width={p.width} placed={p.placed} friendIds={p.friendIds} stage={p.stage} mochiMood={p.mood} warmth={p.warmth} time={p.time} interactive={false} />;
});

/** Gentle typewriter. Lives in its own component so only this text re-renders per letter. */
function Typewriter({ text, skip, onDone }: { text: string; skip: number; onDone: () => void }) {
  const [count, setCount] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  useEffect(() => {
    const t = setInterval(() => setCount((c) => Math.min(text.length, c + 1)), 28);
    return () => clearInterval(t);
  }, [text]);
  useEffect(() => {
    if (skip > 0) setCount(text.length);
  }, [skip, text.length]);
  useEffect(() => {
    if (count >= text.length) doneRef.current();
  }, [count, text.length]);
  return (
    <AppText variant="body" style={{ minHeight: 72 }}>
      {text.slice(0, count)}
    </AppText>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, alignItems: 'center', paddingHorizontal: space.margin, gap: space.md },
  header: { alignItems: 'center', gap: 2 },
  islandWrap: { borderRadius: radius.xl, overflow: 'hidden' },
  bubble: { alignSelf: 'stretch', backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.lg, gap: 6, ...softShadow },
  beatRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  beatDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.creamMid },
  card: { alignSelf: 'stretch', alignItems: 'center', backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.lg, gap: space.md, ...softShadow },
});
