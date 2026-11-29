/**
 * A NEW FRIEND — the most special moment: a silhouette wobbles… then pops into colour.
 */
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInDown, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Mochi } from '@/components/mochi/Mochi';
import { Particles } from '@/components/mochi/Particles';
import { PushButton } from '@/components/PushButton';
import { playSound } from '@/lib/sound';
import { getFriend, RARITY_COLOR, RARITY_LABEL } from '@/data/friends';
import { feedback } from '@/lib/feedback';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, space } from '@/theme';

const SHADOW = { fur: '#3A3D4A', dark: '#2C2F3A', belly: '#3A3D4A', muzzle: '#2C2F3A' };

export default function FriendReveal() {
  const insets = useSafeAreaInsets();
  const id = useGameStore((s) => s.lastReward?.newFriendId);
  const friend = id ? getFriend(id) : undefined;
  const [revealed, setRevealed] = useState(false);
  const wobble = useSharedValue(0);

  useEffect(() => {
    wobble.value = withRepeat(withSequence(withTiming(-5, { duration: 180, easing: Easing.inOut(Easing.sin) }), withTiming(5, { duration: 180, easing: Easing.inOut(Easing.sin) })), 4, true);
    const t = setTimeout(() => {
      setRevealed(true);
      feedback.big();
      playSound('levelup');
    }, 1500);
    return () => clearTimeout(t);
  }, [wobble]);

  const wobbleStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wobble.value}deg` }] }));

  if (!friend) {
    router.dismissTo('/');
    return null;
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.xl, paddingBottom: insets.bottom + space.lg }]}>
      <AppText variant="label" color="#CFE9E6" center>
        {revealed ? 'A NEW FRIEND ARRIVED' : 'A visitor is coming…'}
      </AppText>
      <View style={styles.center}>
        {revealed ? (
          <Animated.View entering={ZoomIn.springify().damping(10)} style={styles.stage}>
            <View style={styles.glow} />
            <Mochi size={200} accessory={friend.accessory} colors={friend.colors} showOrange={false} mood="happy" />
            <Particles kind="sparkle" size={200} loop />
          </Animated.View>
        ) : (
          <Animated.View style={[styles.stage, wobbleStyle]}>
            <Mochi size={200} accessory={friend.accessory} colors={SHADOW} showOrange={false} still silhouette />
          </Animated.View>
        )}
        {revealed && (
          <Animated.View entering={FadeInDown.delay(250)} style={{ alignItems: 'center', gap: 6 }}>
            <View style={[styles.rarity, { backgroundColor: RARITY_COLOR[friend.rarity] }]}>
              <AppText variant="caption" color={colors.white}>
                {RARITY_LABEL[friend.rarity].toUpperCase()}
              </AppText>
            </View>
            <AppText variant="display" color={colors.white} center>
              {friend.name}
            </AppText>
            <AppText color="#CFE9E6" center style={{ maxWidth: 280 }}>
              {friend.bio}
            </AppText>
          </Animated.View>
        )}
      </View>
      {revealed && (
        <Animated.View entering={FadeIn.delay(600)}>
          <PushButton label="Welcome to the island" onPress={() => router.dismissTo('/')} />
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#1E3B44', paddingHorizontal: space.margin },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  stage: { width: 240, height: 240, alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', width: 230, height: 230, borderRadius: 115, backgroundColor: 'rgba(255,214,140,0.25)' },
  rarity: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.full },
});
