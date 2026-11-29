/**
 * Haptics in one place, so the "Haptics" setting is respected everywhere.
 * Keep them for meaningful moments only (check-ins, rewards) — not every tap.
 */
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

import { useGameStore } from '@/store/useGameStore';

const enabled = () => Platform.OS !== 'web' && useGameStore.getState().haptics;

export const feedback = {
  tap: () => enabled() && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light),
  success: () => enabled() && Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  big: () => enabled() && Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy),
  soft: () => enabled() && Haptics.selectionAsync(),
};
