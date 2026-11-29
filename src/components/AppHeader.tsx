import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { images } from '@/data/images';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, radius } from '@/theme';
import { AppText } from './AppText';

/** The "CAPY Island" pill + orange balance + profile button at the top of every main screen. */
export function AppHeader() {
  const oranges = useGameStore((s) => s.oranges);

  return (
    <View style={styles.row}>
      <Pressable style={styles.brand} onPress={() => router.navigate('/')}>
        <Image source={images.icon} style={styles.logo} />
        <View>
          <AppText variant="labelSm" color={colors.brown}>
            CAPY
          </AppText>
          <AppText variant="headlineSm" style={{ marginTop: -2 }}>
            Island
          </AppText>
        </View>
      </Pressable>

      <View style={styles.right}>
        <View style={styles.balance}>
          <AppText style={{ fontSize: 16 }}>🍊</AppText>
          <AppText variant="labelLg">{oranges}</AppText>
        </View>
        <Pressable style={styles.profile} onPress={() => router.push('/settings')} hitSlop={6}>
          <MaterialCommunityIcons name="account" size={20} color={colors.white} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 8 },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.cream,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 16,
    borderRadius: radius.full,
    ...cardShadow,
  },
  logo: { width: 34, height: 34, borderRadius: 17 },
  right: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  balance: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.cream,
    paddingHorizontal: 14,
    height: 36,
    borderRadius: radius.full,
    ...cardShadow,
  },
  profile: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.brown,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
