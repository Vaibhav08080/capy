/**
 * Rendered once at the root, above everything: flying oranges + celebration overlay.
 */
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, FadeOut, useAnimatedStyle, useSharedValue, withDelay, withTiming, ZoomIn } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { feedback } from '@/lib/feedback';
import { colors, radius } from '@/theme';
import { AppText } from '../AppText';
import { Mochi } from '../mochi/Mochi';
import { OrangeHat } from '../mochi/MochiArt';
import { Particles } from '../mochi/Particles';
import { dismissCelebration, landFlight, useFx, type Flight } from './rewardFx';

export function RewardLayer() {
  const flights = useFx((s) => s.flights);
  const counter = useFx((s) => s.counter);
  const celebration = useFx((s) => s.celebration);

  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {counter && flights.map((f) => <FlightView key={f.id} flight={f} to={counter} />)}
      {celebration && <CelebrationView key={celebration.id} title={celebration.title} subtitle={celebration.subtitle} badge={celebration.badge} />}
    </View>
  );
}

function FlightView({ flight, to }: { flight: Flight; to: { x: number; y: number } }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: flight.count }, (_, i) => (
        <FlyingOrange key={i} from={flight.from} to={to} delay={i * 55} last={i === flight.count - 1} onLand={() => landFlight(flight.id)} />
      ))}
    </View>
  );
}

const SIZE = 26;

function FlyingOrange({ from, to, delay, last, onLand }: { from: { x: number; y: number }; to: { x: number; y: number }; delay: number; last: boolean; onLand: () => void }) {
  const t = useSharedValue(0);
  // a little random spread so they don't fly in a single file
  const [spread] = useState(() => (Math.random() - 0.5) * 60);
  useEffect(() => {
    t.value = withDelay(
      delay,
      withTiming(1, { duration: 820, easing: Easing.bezier(0.45, 0, 0.25, 1) }, (finished) => {
        if (finished && last) scheduleOnRN(onLand);
      }),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const style = useAnimatedStyle(() => {
    // quadratic bezier: from → control (up and sideways) → counter
    const cx = (from.x + to.x) / 2 + spread;
    const cy = Math.min(from.y, to.y) - 90;
    const u = t.value;
    const x = (1 - u) * (1 - u) * from.x + 2 * (1 - u) * u * cx + u * u * to.x;
    const y = (1 - u) * (1 - u) * from.y + 2 * (1 - u) * u * cy + u * u * to.y;
    return {
      opacity: u === 0 ? 0 : 1,
      transform: [{ translateX: x - SIZE / 2 }, { translateY: y - SIZE / 2 }, { scale: u < 0.15 ? 0.5 + u * 4 : 1.1 - u * 0.35 }],
    };
  });
  return (
    <Animated.View style={[{ position: 'absolute', left: 0, top: 0 }, style]}>
      <OrangeHat size={SIZE} />
    </Animated.View>
  );
}

function CelebrationView({ title, subtitle, badge }: { title: string; subtitle?: string; badge?: string }) {
  useEffect(() => {
    feedback.big();
    const t = setTimeout(dismissCelebration, 3200);
    return () => clearTimeout(t);
  }, []);
  return (
    <Animated.View entering={FadeIn.duration(320)} exiting={FadeOut.duration(320)} style={styles.backdrop}>
      <Pressable style={StyleSheet.absoluteFill} onPress={dismissCelebration} accessibilityLabel="Close" />
      <Animated.View entering={ZoomIn.springify().damping(13)} style={styles.card} pointerEvents="none">
        {badge && (
          <View style={styles.badge}>
            <AppText variant="caption" color={colors.white}>
              {badge}
            </AppText>
          </View>
        )}
        <View>
          <Mochi size={150} mood="happy" />
          <Particles kind="sparkle" size={150} loop />
        </View>
        <AppText variant="title" center style={{ marginTop: 8 }}>
          {title}
        </AppText>
        {subtitle && (
          <AppText variant="bodySm" color={colors.textMuted} center>
            {subtitle}
          </AppText>
        )}
        <AppText variant="caption" color={colors.textSoft} style={{ marginTop: 12 }}>
          Tap anywhere to continue
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(59,47,42,0.45)', alignItems: 'center', justifyContent: 'center', zIndex: 50 },
  card: { width: 290, backgroundColor: colors.cream, borderRadius: radius.xl, padding: 24, alignItems: 'center' },
  badge: { backgroundColor: colors.orange, paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.full, marginBottom: 8 },
});
