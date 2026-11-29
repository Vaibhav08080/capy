/**
 * A NEW FRIEND — the most special moment: a silhouette wobbles… then pops into colour.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Mochi } from '@/components/mochi/Mochi';
import { Particles } from '@/components/mochi/Particles';
import { PushButton } from '@/components/PushButton';
import { playSound } from '@/lib/sound';
import { getFriend, RARITY_NOTE } from '@/data/friends';
import { mochiReact } from '@/store/mochiBus';
import { feedback } from '@/lib/feedback';
import { useGameStore } from '@/store/useGameStore';
import { colors, space } from '@/theme';

const SHADOW = { fur: '#3A3D4A', dark: '#2C2F3A', belly: '#3A3D4A', muzzle: '#2C2F3A' };

export default function FriendReveal() {
  const insets = useSafeAreaInsets();
  const capyName = useGameStore((s) => s.capyName);
  // which friend: the one waiting to be met (survives the app closing on the reward screen)
  const [id] = useState(() => useGameStore.getState().pendingFriend ?? useGameStore.getState().lastReward?.newFriendId);
  const friend = id ? getFriend(id) : undefined;
  const [revealed, setRevealed] = useState(false);
  const wobble = useSharedValue(0);
  const lift = useSharedValue(0);

  useEffect(() => {
    useGameStore.getState().clearPendingFriend();
    // a gentle, growing wiggle: someone's in there
    wobble.value = withRepeat(withSequence(withTiming(-4, { duration: 420, easing: Easing.inOut(Easing.sin) }), withTiming(4, { duration: 420, easing: Easing.inOut(Easing.sin) })), -1, true);
    lift.value = withRepeat(withTiming(-6, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [wobble, lift]);

  const wobbleStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }, { rotate: `${wobble.value}deg` }] }));

  if (!friend) {
    router.dismissTo('/');
    return null;
  }

  const reveal = () => {
    if (revealed) return;
    setRevealed(true);
    feedback.big();
    playSound('levelup');
    mochiReact('excited');
  };
  const note = RARITY_NOTE[friend.rarity];

  return (
    <Pressable onPress={reveal} style={[styles.root, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg }]} accessibilityHint="Tap to say hi">
      <AppText variant="label" color="#CFE9E6" center>
        {revealed ? 'SOMEONE SAW YOUR STEAM' : 'Someone is swimming over…'}
      </AppText>
      <View style={styles.center}>
        {revealed ? (
          <Animated.View entering={ZoomIn.duration(600).easing(Easing.out(Easing.back(1.4)))} style={styles.stage}>
            <View style={styles.glow} />
            <Mochi size={200} accessory={friend.accessory} colors={friend.colors} showOrange={false} mood="happy" />
            <Particles kind="sparkle" size={200} />
          </Animated.View>
        ) : (
          <Animated.View style={[styles.stage, wobbleStyle]}>
            <Mochi size={200} colors={SHADOW} showOrange={false} still silhouette />
          </Animated.View>
        )}
        {revealed ? (
          <Animated.View entering={FadeInDown.delay(300).duration(500)} style={{ alignItems: 'center', gap: 6 }}>
            <AppText variant="display" color={colors.white} center>
              {friend.name}
            </AppText>
            <AppText variant="label" color="#FFD9A0" center>
              {friend.epithet}
            </AppText>
            <AppText color="#E6F4F2" center style={{ maxWidth: 300, marginTop: space.sm }}>
              “{friend.arrival}”
            </AppText>
            {note && (
              <AppText variant="caption" color="#9FC9C4" center>
                {note}
              </AppText>
            )}
          </Animated.View>
        ) : (
          <AppText variant="caption" color="#9FC9C4" center>
            Tap to say hi
          </AppText>
        )}
      </View>
      {revealed && (
        <Animated.View entering={FadeIn.delay(900)} style={{ gap: space.sm }}>
          <AppText variant="caption" color="#CFE9E6" center>
            {capyName}: “Hi! Do you like warm water? Please say yes.”
          </AppText>
          <PushButton label="Welcome to the island" onPress={() => router.dismissTo('/')} />
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1E3B44', paddingHorizontal: space.margin },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  stage: { width: 240, height: 240, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: 230, height: 230, borderRadius: 115, backgroundColor: 'rgba(255,214,140,0.25)' },
});
