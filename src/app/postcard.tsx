/**
 * POSTCARD — a card from the dock mailbox (or the album in Journey).
 *   /postcard          → the newest unread postcard
 *   /postcard?id=xyz   → a specific one (re-reading from the album)
 * Opening it adds any gift (a found object) to your bag.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { ItemArt } from '@/components/island/ItemArt';
import { OrangeHat } from '@/components/mochi/MochiArt';
import { PushButton } from '@/components/PushButton';
import { getFound } from '@/data/items';
import { feedback } from '@/lib/feedback';
import { formatShortDate } from '@/lib/dates';
import { playSound } from '@/lib/sound';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, space } from '@/theme';

export default function PostcardScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string }>();
  const mail = useGameStore((s) => s.mail);
  const [id] = useState(() => params.id ?? [...mail].reverse().find((m) => !m.opened)?.id ?? mail[mail.length - 1]?.id);
  const card = mail.find((m) => m.id === id);
  const [firstOpen] = useState(() => !!card && !card.opened);

  // the card slides up out of the mailbox and settles with a tiny tilt
  const t = useSharedValue(0);
  useEffect(() => {
    if (!card) return;
    t.value = withTiming(1, { duration: 700, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
    if (firstOpen) {
      playSound('chime');
      feedback.success();
      const timer = setTimeout(() => useGameStore.getState().openMail(card.id), 300);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const cardStyle = useAnimatedStyle(() => ({
    opacity: t.value,
    transform: [{ translateY: (1 - t.value) * 60 }, { rotate: `${(1 - t.value) * -6 - 1.2}deg` }],
  }));
  const stamp = useSharedValue(0);
  useEffect(() => {
    stamp.value = withDelay(650, withTiming(1, { duration: 260, easing: Easing.out(Easing.back(2)) }));
  }, [stamp]);
  const stampStyle = useAnimatedStyle(() => ({ opacity: stamp.value, transform: [{ scale: 1.6 - stamp.value * 0.6 }, { rotate: '12deg' }] }));

  const close = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!card) {
    return (
      <View style={[styles.root, { justifyContent: 'center' }]}>
        <AppText center>The mailbox is empty. Something will wash up soon.</AppText>
        <PushButton label="Back" onPress={close} style={{ marginTop: space.lg }} />
      </View>
    );
  }
  const gift = card.gift ? getFound(card.gift) : undefined;

  return (
    <Pressable style={[styles.root, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.lg }]} onPress={close} accessibilityHint="Tap to close">
      <Animated.View entering={FadeIn.duration(400)}>
        <AppText variant="caption" color={colors.textMuted} center>
          FROM THE MAILBOX · {formatShortDate(card.day).toUpperCase()}
        </AppText>
      </Animated.View>

      <View style={styles.center}>
        <Animated.View style={[styles.card, cardStyle]}>
          <View style={styles.cardTop}>
            <AppText variant="label" color="#A35010">
              From: {card.from}
            </AppText>
            <Animated.View style={[styles.stamp, stampStyle]}>
              <OrangeHat size={30} />
            </Animated.View>
          </View>
          <View style={styles.lines}>
            {card.text.split('\n').map((line, i) => (
              <AppText key={i} variant="body" color="#3B2F2A" style={styles.handwriting}>
                {line}
              </AppText>
            ))}
          </View>
        </Animated.View>

        {gift && (
          <Animated.View entering={FadeInDown.delay(900).duration(500)} style={styles.gift}>
            <ItemArt id={gift.id} size={64} />
            <View style={{ flex: 1 }}>
              <AppText variant="label">{gift.name}</AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {gift.note}
              </AppText>
              <AppText variant="caption" color={colors.orangeText} style={{ marginTop: 2 }}>
                {firstOpen ? 'Added to your bag. Place it from Decorate.' : 'In your bag.'}
              </AppText>
            </View>
          </Animated.View>
        )}
      </View>

      <PushButton label="Back to the island" onPress={close} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: space.margin },
  center: { flex: 1, justifyContent: 'center', gap: space.lg },
  card: {
    backgroundColor: '#FFF9EE',
    borderRadius: radius.md,
    padding: space.lg,
    borderWidth: 1,
    borderColor: '#E7D3B3',
    shadowColor: '#5E3D22',
    shadowOpacity: 0.12,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: space.md },
  stamp: { width: 46, height: 52, borderWidth: 2, borderStyle: 'dashed', borderColor: '#E8584A', borderRadius: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFF1E0' },
  lines: { gap: 6 },
  handwriting: { lineHeight: 24 },
  gift: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.cream, borderRadius: radius.lg, padding: space.md, borderWidth: 1, borderColor: colors.border },
});
