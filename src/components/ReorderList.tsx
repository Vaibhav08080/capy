/**
 * Drag habits into the order you like. Grab the handle (≡) and slide up or down;
 * when you let go, the others glide into place.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { LinearTransition, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { feedback } from '@/lib/feedback';
import type { Habit } from '@/store/types';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';
import { HabitArt } from './HabitArt';

const ROW = 64;

export function ReorderList({ habits, onChange }: { habits: Habit[]; onChange: (ids: string[]) => void }) {
  const [order, setOrder] = useState(() => habits.map((h) => h.id));
  const byId = new Map(habits.map((h) => [h.id, h]));

  const move = (from: number, to: number) => {
    if (from === to) return;
    const next = [...order];
    const [id] = next.splice(from, 1);
    next.splice(to, 0, id);
    setOrder(next);
    onChange(next);
    feedback.soft();
  };

  return (
    <View style={styles.list}>
      {order.map((id, i) => {
        const h = byId.get(id);
        if (!h) return null;
        return <Row key={id} habit={h} index={i} count={order.length} onDrop={move} />;
      })}
    </View>
  );
}

function Row({ habit, index, count, onDrop }: { habit: Habit; index: number; count: number; onDrop: (from: number, to: number) => void }) {
  const y = useSharedValue(0);
  const lifted = useSharedValue(0);

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      'worklet';
      lifted.value = withSpring(1, { damping: 16, stiffness: 220 });
    },
    onUpdate: (e) => {
      'worklet';
      y.value = e.translationY;
    },
    onFinalize: () => {
      'worklet';
      const to = Math.max(0, Math.min(count - 1, index + Math.round(y.value / ROW)));
      lifted.value = withSpring(0, { damping: 16, stiffness: 220 });
      y.value = 0;
      scheduleOnRN(onDrop, index, to);
    },
  });

  const style = useAnimatedStyle(() => ({
    zIndex: lifted.value > 0.01 ? 10 : 0,
    transform: [{ translateY: y.value }, { scale: 1 + lifted.value * 0.03 }],
    shadowOpacity: lifted.value * 0.18,
  }));

  return (
    <Animated.View layout={LinearTransition.duration(220)} style={[styles.row, style]}>
      <HabitArt name={habit.name} emoji={habit.emoji} tint={habit.tint} size={44} />
      <AppText style={{ flex: 1 }} numberOfLines={1}>
        {habit.name}
      </AppText>
      <GestureDetector gesture={pan}>
        <View style={styles.handle} accessibilityLabel={`Drag to move ${habit.name}`} hitSlop={10}>
          <MaterialCommunityIcons name="drag-horizontal-variant" size={26} color={colors.textMuted} />
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: 12, backgroundColor: colors.cream, borderRadius: radius.lg, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border },
  row: {
    height: ROW,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.cream,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    shadowColor: '#5E3D22',
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
  },
  handle: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
