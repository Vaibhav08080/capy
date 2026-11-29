/**
 * STORY — a short cutscene when a chapter unlocks (or replayed from the Journey).
 *
 *   beats "before" → the island as it was;  last beat "after" → it grows (soft crossfade
 *   + sparkles + chime);  then the chapter card with its orange reward.
 *
 *   /story            → plays the pending chapter
 *   /story?chapter=3  → replays chapter 3 (no reward)
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { IslandScene, ISLAND_ASPECT, timeOfDay } from '@/components/island/IslandScene';
import { Particles } from '@/components/mochi/Particles';
import { PushButton } from '@/components/PushButton';
import { CHAPTERS } from '@/data/story';
import { feedback } from '@/lib/feedback';
import { playSound } from '@/lib/sound';
import { mochiReact } from '@/store/mochiBus';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, softShadow, space } from '@/theme';

export default function StoryScreen() {
  const params = useLocalSearchParams<{ chapter?: string }>();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const pending = useGameStore((s) => s.pendingChapter);
  const capyName = useGameStore((s) => s.capyName);
  const placed = useGameStore((s) => s.placed);
  const friends = useGameStore((s) => s.friends);

  const replay = params.chapter != null;
  const n = replay ? Number(params.chapter) : pending;
  const chapter = CHAPTERS.find((c) => c.n === n);

  const [beat, setBeat] = useState(0);
  const [shown, setShown] = useState(''); // typewriter text
  const [done, setDone] = useState(false); // all beats read → chapter card

  const width = Math.min(screenW, 520);
  const islandW = Math.min(width, (screenH * 0.5) * ISLAND_ASPECT);

  const close = () => {
    if (!replay) useGameStore.getState().clearPendingChapter();
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      close();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // gentle typewriter
  const full = chapter?.beats[beat]?.text ?? '';
  const typing = shown.length < full.length;
  useEffect(() => {
    setShown('');
    if (!full) return;
    let i = 0;
    const t = setInterval(() => {
      i += 1;
      setShown(full.slice(0, i));
      if (i >= full.length) clearInterval(t);
    }, 24);
    return () => clearInterval(t);
  }, [full]);

  // crossfade the island to its new stage on the "after" beat
  const grown = useSharedValue(0);
  const isAfter = chapter?.beats[beat]?.scene === 'after';
  const [sparkle, setSparkle] = useState(0);
  const firedAfter = useRef(false);
  useEffect(() => {
    if (!isAfter || firedAfter.current) return;
    firedAfter.current = true;
    grown.value = withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.sin) });
    playSound('chime');
    feedback.success();
    setSparkle(Date.now());
    mochiReact('excited');
  }, [isAfter, grown]);
  const afterStyle = useAnimatedStyle(() => ({ opacity: grown.value, transform: [{ scale: 0.97 + grown.value * 0.03 }] }));

  if (!chapter) {
    return (
      <View style={[styles.root, { justifyContent: 'center', alignItems: 'center' }]}>
        <PushButton label="Back to the island" onPress={close} />
      </View>
    );
  }

  const advance = () => {
    if (typing) {
      setShown(full);
      return;
    }
    feedback.tap();
    if (beat < chapter.beats.length - 1) setBeat(beat + 1);
    else {
      setDone(true);
      if (!replay) playSound('levelup');
    }
  };

  const friendIds = Object.keys(friends);
  const current = chapter.beats[beat];
  const before = chapter.n - 1;

  return (
    <Pressable style={[styles.root, { paddingTop: insets.top + space.md, paddingBottom: insets.bottom + space.lg }]} onPress={done ? undefined : advance} accessibilityHint="Tap to continue the story">
      <Animated.View entering={FadeIn.duration(600)} style={styles.header}>
        <AppText variant="caption" color={colors.orangeText}>
          CHAPTER {chapter.n}
        </AppText>
        <AppText variant="title">{chapter.title}</AppText>
      </Animated.View>

      <View style={[styles.islandWrap, { width: islandW, height: islandW / ISLAND_ASPECT }]} pointerEvents="none">
        <IslandScene width={islandW} placed={placed} friendIds={before >= 3 ? friendIds : []} stage={before} mochiMood={current.mood} warmth={0.4} time={timeOfDay()} interactive={false} />
        <Animated.View style={[StyleSheet.absoluteFill, afterStyle]}>
          <IslandScene width={islandW} placed={placed} friendIds={friendIds} stage={chapter.n} mochiMood={isAfter || done ? current.mood : 'neutral'} warmth={0.8} time={timeOfDay()} interactive={false} />
        </Animated.View>
        {sparkle > 0 && <Particles key={sparkle} kind="sparkle" size={islandW} />}
      </View>

      {!done ? (
        <View style={styles.bubble}>
          <AppText variant="caption" color={colors.textMuted}>
            {capyName.toUpperCase()}
          </AppText>
          <AppText variant="body" style={{ minHeight: 72 }}>
            {shown}
          </AppText>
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

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, alignItems: 'center', paddingHorizontal: space.margin, gap: space.md },
  header: { alignItems: 'center', gap: 2 },
  islandWrap: { borderRadius: radius.xl, overflow: 'hidden' },
  bubble: { alignSelf: 'stretch', backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.lg, gap: 6, ...softShadow },
  beatRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  beatDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.creamMid },
  card: { alignSelf: 'stretch', alignItems: 'center', backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.lg, gap: space.md, ...softShadow },
});
