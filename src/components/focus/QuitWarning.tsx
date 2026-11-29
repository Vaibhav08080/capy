import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { images } from '@/data/images';
import { formatShortDuration } from '@/lib/dates';
import { colors, radius, space } from '@/theme';

type Props = {
  visible: boolean;
  capyName: string;
  potentialOranges: number;
  elapsedSec: number;
  remainingSec: number | null; // null in stopwatch mode
  onKeepGoing: () => void;
  onGiveUp: () => void;
};

/** "Wait, don't leave Mochi!" — shown when the user tries to quit early. */
export function QuitWarning({ visible, capyName, potentialOranges, elapsedSec, remainingSec, onKeepGoing, onGiveUp }: Props) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onKeepGoing}>
      <Animated.View entering={FadeIn.duration(200)} style={styles.backdrop}>
        <Animated.View entering={ZoomIn.springify().damping(15)} style={styles.card}>
          <View style={styles.warnPill}>
            <MaterialCommunityIcons name="alert-outline" size={14} color={colors.brownDark} />
            <AppText variant="labelSm" color={colors.brownDark}>
              QUIT FOCUS
            </AppText>
          </View>

          <Image source={images.capySad} style={styles.sad} contentFit="cover" />

          <AppText variant="headlineLg" center>
            Wait, don't leave {capyName}!
          </AppText>
          <AppText variant="headlineSm" center color={colors.brown} style={{ marginTop: 4 }}>
            If you stop now, Capy gets no oranges 🥺
          </AppText>

          <View style={styles.table}>
            <Row icon="close-circle-outline" label="Oranges Earned" value={`0 / ${potentialOranges} 🍊`} danger />
            <Row
              icon="circle-slice-5"
              label="Elapsed Focus"
              value={`${formatShortDuration(elapsedSec)}${remainingSec !== null ? ` (${formatShortDuration(remainingSec)} left)` : ''}`}
            />
            <Row icon="heart-broken-outline" label="This session" value="WON'T COUNT" pill />
          </View>

          <AppText variant="bodySm" color={colors.textMuted} center style={{ marginVertical: space.md }}>
            ⭐ {capyName} believes in you! You can do this ✨
          </AppText>

          <PushButton label="Keep Focusing 🍊" icon="play" onPress={onKeepGoing} />
          <Pressable onPress={onGiveUp} style={{ paddingVertical: 14 }}>
            <AppText variant="labelLg" color={colors.textSoft} center>
              Give up and leave
            </AppText>
          </Pressable>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}

function Row({ icon, label, value, danger, pill }: { icon: any; label: string; value: string; danger?: boolean; pill?: boolean }) {
  return (
    <View style={styles.row}>
      <MaterialCommunityIcons name={icon} size={20} color={danger ? colors.danger : colors.brownDark} />
      <AppText variant="bodyMd" style={{ flex: 1 }}>
        {label}
      </AppText>
      {pill ? (
        <View style={styles.atRisk}>
          <AppText variant="labelSm" color={colors.brownDark}>
            {value}
          </AppText>
        </View>
      ) : (
        <AppText variant="labelLg" color={danger ? colors.danger : colors.text}>
          {value}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(59,47,42,0.45)', justifyContent: 'center', padding: space.lg },
  card: { backgroundColor: colors.white, borderRadius: radius.xl, padding: space.lg },
  warnPill: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.creamMid,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  sad: {
    width: 130,
    height: 130,
    borderRadius: 65,
    alignSelf: 'center',
    marginVertical: space.md,
    borderWidth: 4,
    borderColor: colors.creamMid,
  },
  table: { backgroundColor: colors.creamLow, borderRadius: radius.md, marginTop: space.md, paddingHorizontal: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11 },
  atRisk: { backgroundColor: colors.creamMid, paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full },
});
