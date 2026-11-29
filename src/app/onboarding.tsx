import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { Pill } from '@/components/ui';
import { images } from '@/data/images';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, radius, space } from '@/theme';

const SLIDES = [
  {
    image: images.capyAlone,
    badge: 'WHISPERING ISLE',
    chapter: 'CHAPTER 1 • WELCOME TO SOLITUDE',
    title: 'Meet Capy.',
    highlight: "He's all alone.",
    body: 'On a tiny quiet island in the endless sea, Capy dreams of building a bustling, cozy sanctuary. He just needs a gentle companion to guide the way.',
    tags: [] as string[],
    cta: 'Say hello to Capy',
  },
  {
    image: images.capyHabits,
    badge: 'RITUALS → ORANGES',
    chapter: 'CHAPTER 2 • GENTLE RITUALS',
    title: 'Build habits,',
    highlight: 'earn oranges.',
    body: 'Every habit you complete and every focus session you finish turns into juicy oranges 🍊 for Capy to spend on his island.',
    tags: ['💧 Drink water', '📖 Read', '🧘 Stretch'],
    cta: 'Next',
  },
  {
    image: images.islandParadise,
    badge: 'ONSEN UNLOCKED',
    chapter: 'CHAPTER 3 • PARADISE TOGETHER',
    title: 'Grow your island',
    highlight: 'together.',
    body: 'Unlock cozy hot springs, lush sakura trees and glowing lanterns — and attract adorable capybara friends from across the ocean.',
    tags: ['♨️ Daily Relax', '🏮 Night Glow', '🌱 Gentle Habits'],
    cta: "Let's go 🍊",
  },
];

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList>(null);
  const [page, setPage] = useState(0);
  const completeOnboarding = useGameStore((s) => s.completeOnboarding);
  const hasOnboarded = useGameStore((s) => s.hasOnboarded);

  const finish = () => {
    completeOnboarding();
    router.replace('/');
  };

  const next = () => {
    if (page === SLIDES.length - 1) return finish();
    listRef.current?.scrollToIndex({ index: page + 1, animated: true });
  };

  if (hasOnboarded) return <Redirect href="/" />;

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + space.lg }]}>
      {/* top bar */}
      <View style={styles.topBar}>
        <MaterialCommunityIcons name="leaf" size={26} color={colors.brown} />
        <AppText variant="headlineSm">Welcome</AppText>
        <Pressable onPress={finish} hitSlop={10} style={styles.skip}>
          <MaterialCommunityIcons name="close" size={18} color={colors.text} />
          <AppText variant="labelLg">Skip</AppText>
        </Pressable>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.chapter}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
        renderItem={({ item, index }) => (
          <View style={{ width, paddingHorizontal: space.margin }}>
            <View style={styles.imageCard}>
              <Image source={item.image} style={styles.image} contentFit="cover" transition={300} />
              <View style={styles.imageBadge}>
                <View style={styles.dot} />
                <AppText variant="labelMd" color={colors.tealDark}>
                  {item.badge}
                </AppText>
              </View>
            </View>

            {page === index && (
              <Animated.View entering={FadeInDown.duration(450)} style={{ alignItems: 'center' }}>
                <Pill label={item.chapter} bg={colors.creamMid} color={colors.brownDark} style={styles.chapter} />
                <AppText variant="headlineLg" center>
                  {item.title}
                </AppText>
                <AppText variant="headlineLg" center color={colors.brown}>
                  {item.highlight}
                </AppText>
                <AppText variant="bodyLg" color={colors.textMuted} center style={{ marginTop: space.md }}>
                  {item.body}
                </AppText>
                <View style={styles.tags}>
                  {item.tags.map((t: string) => (
                    <Pill key={t} label={t} bg={colors.creamMid} />
                  ))}
                </View>
              </Animated.View>
            )}
          </View>
        )}
      />

      {/* page dots */}
      <View style={styles.dots}>
        {SLIDES.map((s, i) => (
          <View key={s.chapter} style={[styles.pageDot, i === page && styles.pageDotActive]} />
        ))}
      </View>

      <View style={{ paddingHorizontal: space.margin }}>
        <PushButton label={SLIDES[page].cta} icon={page === 0 ? 'hand-wave' : undefined} onPress={next} height={60} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.margin,
    paddingVertical: space.md,
  },
  skip: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  imageCard: {
    aspectRatio: 1,
    width: '100%',
    maxHeight: 360,
    alignSelf: 'center',
    borderRadius: radius.xl,
    padding: 10,
    backgroundColor: colors.white,
    ...cardShadow,
  },
  image: { flex: 1, borderRadius: radius.lg },
  imageBadge: {
    position: 'absolute',
    left: 24,
    bottom: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.tealDark },
  chapter: { alignSelf: 'center', marginTop: space.lg, marginBottom: space.sm, paddingHorizontal: 12, paddingVertical: 5 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: space.md },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: space.lg },
  pageDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.sandDeep },
  pageDotActive: { width: 32, backgroundColor: colors.orange },
});
