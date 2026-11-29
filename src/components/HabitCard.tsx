import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { memo } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import type { Habit } from '@/store/types';
import { cardShadow, colors, radius } from '@/theme';
import { AppText } from './AppText';
import { IconBubble, Pill } from './ui';

type Props = {
  habit: Habit;
  done: boolean;
  repeatLabel: string;
  streak: number;
  onToggle: (habitId: string) => void;
  onLongPress: (habit: Habit) => void;
};

/**
 * One habit row. `memo` means it only re-renders when ITS props change,
 * so ticking one habit doesn't redraw the whole list.
 */
export const HabitCard = memo(function HabitCard({ habit, done, repeatLabel, streak, onToggle, onLongPress }: Props) {
  const scale = useSharedValue(1);
  const checkStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const toggle = () => {
    // little "pop" when checking
    scale.value = withSequence(withSpring(1.25, { duration: 120 }), withSpring(1, { damping: 8 }));
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(done ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success);
    }
    onToggle(habit.id);
  };

  return (
    <Pressable
      onPress={toggle}
      onLongPress={() => onLongPress(habit)}
      delayLongPress={350}
      style={[styles.card, done && styles.cardDone]}
    >
      <IconBubble emoji={habit.emoji} bg={habit.tint} size={46} />

      <View style={styles.middle}>
        <AppText
          variant="headlineSm"
          numberOfLines={1}
          style={done && { textDecorationLine: 'line-through', color: colors.textSoft }}
        >
          {habit.name}
        </AppText>
        <View style={styles.pills}>
          <Pill label={repeatLabel} bg={colors.creamMid} />
          {streak > 0 && <Pill label={`🔥 ${streak}`} bg={colors.orangeSoft} color={colors.brownDark} />}
          <Pill label="+10 🍊" bg={colors.creamLow} color={colors.brownDark} />
        </View>
      </View>

      <Animated.View style={[styles.check, done ? styles.checkOn : styles.checkOff, checkStyle]}>
        <MaterialCommunityIcons name="check" size={22} color={done ? colors.white : colors.sandDeep} />
      </Animated.View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.cream,
    marginBottom: 10,
    ...cardShadow,
  },
  cardDone: { backgroundColor: colors.tealSoft },
  middle: { flex: 1, gap: 6 },
  pills: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  check: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  checkOn: { backgroundColor: colors.tealDark, borderBottomWidth: 3, borderBottomColor: '#00504D' },
  checkOff: { backgroundColor: colors.creamMid, borderBottomWidth: 3, borderBottomColor: colors.sandDeep },
});
