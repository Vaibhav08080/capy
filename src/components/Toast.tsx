import { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { create } from 'zustand';

import { colors, radius } from '@/theme';
import { AppText } from './AppText';

/**
 * Tiny toast system (works on Android, iOS and web — unlike Alert on web).
 * Call `showToast('Bought!')` from anywhere.
 */
type ToastState = { message: string | null; id: number };
const useToastStore = create<ToastState>(() => ({ message: null, id: 0 }));

export function showToast(message: string) {
  useToastStore.setState((s) => ({ message, id: s.id + 1 }));
}

/** Render once, in the root layout. */
export function ToastHost() {
  const { message, id } = useToastStore();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => useToastStore.setState({ message: null }), 2200);
    return () => clearTimeout(timer);
  }, [message, id]);

  if (!message) return null;
  return (
    <Animated.View
      key={id}
      entering={FadeInUp.springify().damping(16)}
      exiting={FadeOutUp}
      pointerEvents="none"
      style={[styles.toast, { top: insets.top + 10 }]}
    >
      <AppText variant="labelLg" color={colors.cream} center>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: colors.text,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radius.full,
    maxWidth: '90%',
    zIndex: 100,
  },
});
