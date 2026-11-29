import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, radius, space } from '@/theme';
import { AppText } from './AppText';
import type { IconName } from './ui';

export type SheetAction = { label: string; icon: IconName; onPress: () => void; tone?: 'danger' };

/** Bottom sheet with a title and either a list of actions or custom content. */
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
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(150)} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <Animated.View entering={SlideInDown.springify().damping(20)} style={[styles.sheet, { paddingBottom: insets.bottom + space.lg }]}>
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
                  onClose();
                  a.onPress();
                }}
                style={styles.row}
              >
                <MaterialCommunityIcons name={a.icon} size={22} color={a.tone === 'danger' ? '#B3402E' : colors.text} />
                <AppText color={a.tone === 'danger' ? '#B3402E' : colors.text}>{a.label}</AppText>
              </Pressable>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(59,47,42,0.35)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.background, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: space.lg },
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: colors.sandDeep, alignSelf: 'center', marginBottom: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, height: 52, paddingHorizontal: 8, borderRadius: radius.sm },
});
