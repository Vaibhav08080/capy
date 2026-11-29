import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, space } from '@/theme';
import { AppText } from './AppText';
import type { IconName } from './ui';

export type SheetAction = { label: string; icon: IconName; onPress: () => void; tone?: 'danger' };

/**
 * Bottom sheet with a title and either a list of actions or custom content.
 * Slides up with one calm ease (no spring wobble) and slides back down before it
 * disappears; a tapped action runs after the sheet has closed.
 */
export function ActionSheet({
  visible,
  title,
  message,
  actions,
  children,
  onClose,
}: {
  visible: boolean;
  title: string;
  message?: string;
  actions?: SheetAction[];
  children?: ReactNode;
  onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const [mounted, setMounted] = useState(visible);
  const t = useSharedValue(0); // 0 = hidden, 1 = open
  const after = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      t.value = withTiming(1, { duration: 320, easing: Easing.bezier(0.2, 0.8, 0.2, 1) });
    } else if (mounted) {
      t.value = withTiming(0, { duration: 240, easing: Easing.bezier(0.4, 0, 1, 1) }, (finished) => {
        if (finished) scheduleOnRN(onHidden);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  function onHidden() {
    setMounted(false);
    const run = after.current;
    after.current = null;
    run?.();
  }

  const backdropStyle = useAnimatedStyle(() => ({ opacity: t.value }));
  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: (1 - t.value) * Math.min(520, height * 0.7) }] }));

  if (!mounted) return null;
  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.root}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        </Animated.View>
        <Animated.View style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }, sheetStyle]}>
          <View style={styles.handle} />
          <AppText variant="headline" center>
            {title}
          </AppText>
          {message && (
            <AppText variant="bodySm" color={colors.textMuted} center style={{ marginTop: 4 }}>
              {message}
            </AppText>
          )}
          <View style={{ marginTop: space.lg }}>
            {children}
            {actions?.map((a) => (
              <Pressable
                key={a.label}
                accessibilityRole="button"
                onPress={() => {
                  after.current = a.onPress; // run once the sheet is gone
                  onClose();
                }}
                style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.creamMid }]}
              >
                <MaterialCommunityIcons name={a.icon} size={22} color={a.tone === 'danger' ? '#B3402E' : colors.text} />
                <AppText color={a.tone === 'danger' ? '#B3402E' : colors.text}>{a.label}</AppText>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { backgroundColor: 'rgba(59,47,42,0.35)' },
  sheet: { backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space.lg },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.sandDeep, alignSelf: 'center', marginBottom: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 52, paddingHorizontal: 8, borderRadius: radius.sm },
});
