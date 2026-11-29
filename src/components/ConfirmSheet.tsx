import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, space } from '@/theme';
import { AppText } from './AppText';
import { PushButton } from './PushButton';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** "danger" makes the confirm button the small one (for destructive actions). */
  tone?: 'normal' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
};

/** Bottom sheet asking "are you sure?". Works the same on every platform. */
export function ConfirmSheet({ visible, title, message, confirmLabel, cancelLabel = 'Cancel', tone = 'normal', onConfirm, onCancel }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onCancel}>
      <Animated.View entering={FadeIn} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <Animated.View entering={SlideInDown.springify().damping(18)} style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
          <View style={styles.handle} />
          <AppText variant="headlineMd" center>
            {title}
          </AppText>
          <AppText variant="bodyMd" color={colors.textMuted} center style={{ marginTop: 6, marginBottom: space.lg }}>
            {message}
          </AppText>
          {tone === 'danger' ? (
            <>
              <PushButton label={cancelLabel} onPress={onCancel} />
              <Pressable onPress={onConfirm} style={styles.textButton}>
                <AppText variant="labelLg" color={colors.danger}>
                  {confirmLabel}
                </AppText>
              </Pressable>
            </>
          ) : (
            <>
              <PushButton label={confirmLabel} onPress={onConfirm} />
              <Pressable onPress={onCancel} style={styles.textButton}>
                <AppText variant="labelLg" color={colors.textSoft}>
                  {cancelLabel}
                </AppText>
              </Pressable>
            </>
          )}
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(59,47,42,0.35)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: space.lg,
  },
  handle: { width: 44, height: 5, borderRadius: 3, backgroundColor: colors.sandDeep, alignSelf: 'center', marginBottom: space.md },
  textButton: { alignItems: 'center', paddingVertical: 14 },
});
