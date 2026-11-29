/**
 * The 🍊 balance. It registers its screen position so flying oranges know where to land,
 * waits for them to arrive, then pops and updates.
 */
import { useIsFocused } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { useGameStore } from '@/store/useGameStore';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';
import { setCounterPosition, useFx } from './fx/rewardFx';
import { OrangeHat } from './mochi/MochiArt';

export function OrangeCounter({ startFrom }: { startFrom?: number } = {}) {
  const oranges = useGameStore((s) => s.oranges);
  const flying = useFx((s) => s.flights.length > 0);
  const landedId = useFx((s) => s.landedId);
  const [shown, setShown] = useState(startFrom ?? oranges);
  const ref = useRef<ComponentRef<typeof View>>(null);
  const focused = useIsFocused();
  const pop = useSharedValue(1);

  // Register where I am on screen (when my screen is visible)
  const measure = () => {
    ref.current?.measureInWindow((x: number, y: number, w: number, h: number) => {
      if (w > 0) setCounterPosition({ x: x + 22, y: y + h / 2 });
    });
  };
  useEffect(() => {
    if (focused) setTimeout(measure, 50);
  }, [focused]);

  // Spending (or no flight running) updates right away; earning waits for the oranges to land
  useEffect(() => {
    if (startFrom !== undefined && shown === startFrom) return; // waiting for the reward flight
    if (oranges < shown || !flying) setShown(oranges);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [oranges]);
  useEffect(() => {
    if (landedId === 0) return;
    setShown(useGameStore.getState().oranges);
    pop.value = withSequence(withTiming(1.18, { duration: 150 }), withSpring(1, { damping: 10, stiffness: 160 }));
  }, [landedId, pop]);

  const style = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  return (
    <View ref={ref} onLayout={measure} collapsable={false} accessible accessibilityLabel={`${shown} oranges`}>
      <Animated.View style={[styles.pill, style]}>
        <OrangeHat size={22} />
        <AppText variant="label" style={{ fontVariant: ['tabular-nums'] }}>
          {shown}
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 36,
    paddingLeft: 8,
    paddingRight: 12,
    borderRadius: radius.full,
    backgroundColor: colors.cream,
  },
});
