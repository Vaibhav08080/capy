import { MaterialCommunityIcons } from '@expo/vector-icons';
import { memo } from 'react';
import { Pressable, StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import type { Habit } from '@/store/types';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';

type Props = {
  habit: Habit;
  done: boolean;
  skipped?: boolean;
  meta: string; // "Every day · 🔥 4" etc.
  onToggle: (habit: Habit, point: { x: number; y: number }) => void;
  onLongPress?: (habit: Habit) => void;
  last?: boolean;
};

/**
 * One habit: icon · name · small meta line · big round check.
 * memo → ticking one habit doesn't redraw the others.
 */
export const HabitRow = memo(function HabitRow({ habit, done, skipped, meta, onToggle, onLongPress, last }: Props) {
  const pop = useSharedValue(1);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const press = (e: GestureResponderEvent) => {
    pop.value = withSequence(withTiming(1.15, { duration: 160 }), withSpring(1, { damping: 11, stiffness: 160 }));
    onToggle(habit, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY });
  };

  return (
    <Pressable
      onPress={press}
      onLongPress={onLongPress ? () => onLongPress(habit) : undefined}
      delayLongPress={350}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: done }}
      accessibilityLabel={`${habit.name}. ${meta}`}
      accessibilityHint="Double tap to check off. Long press for more options."
      style={[styles.row, !last && styles.divider]}
    >
      <View style={[styles.icon, { backgroundColor: habit.tint }]}>
        <AppText style={{ fontSize: 22, lineHeight: 28 }}>{habit.emoji}</AppText>
      </View>
      <View style={{ flex: 1 }}>
        <AppText
          numberOfLines={1}
          color={done || skipped ? colors.textSoft : colors.text}
          style={done && { textDecorationLine: 'line-through' }}
        >
          {habit.name}
        </AppText>
        <AppText variant="caption" color={colors.textSoft} numberOfLines={1}>
          {skipped ? 'Skipped today' : meta}
        </AppText>
      </View>
      <Animated.View style={[styles.check, done ? styles.checkOn : styles.checkOff, checkStyle]}>
        {done && <MaterialCommunityIcons name="check-bold" size={20} color={colors.white} />}
      </Animated.View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 8 },
  divider: { borderBottomWidth: 1, borderBottomColor: colors.border },
  icon: { width: 44, height: 44, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  check: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.green },
  checkOff: { borderWidth: 2.5, borderColor: colors.sandDeep, backgroundColor: colors.white },
});
