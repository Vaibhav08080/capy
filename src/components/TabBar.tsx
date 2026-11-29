import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cardShadow, colors, radius } from '@/theme';
import { AppText } from './AppText';
import type { IconName } from './ui';

/** Route name → icon + label. The order here doesn't matter; the layout decides order. */
const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Island', icon: 'home-variant-outline' },
  habits: { label: 'Habits', icon: 'format-list-checks' },
  focus: { label: 'Focus', icon: 'timer-outline' },
  shop: { label: 'Shop', icon: 'storefront-outline' },
  stats: { label: 'Stats', icon: 'chart-bar' },
};

/** Floating cream dock with a raised orange Focus button in the middle (from the Stitch design). */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]} pointerEvents="box-none">
      <View style={styles.dock}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;
          const onPress = () => {
            if (!focused) navigateToTab(route.key);
          };

          // The centre Focus tab is a big raised orange circle
          if (route.name === 'focus') {
            return (
              <Pressable key={route.key} onPress={onPress} style={styles.slot}>
                <View style={styles.focusButton}>
                  <MaterialCommunityIcons name={tab.icon} size={26} color={colors.white} />
                  <AppText variant="labelSm" color={colors.white}>
                    {tab.label}
                  </AppText>
                </View>
              </Pressable>
            );
          }

          const color = focused ? colors.brownDark : colors.textSoft;
          return (
            <Pressable key={route.key} onPress={onPress} style={styles.slot}>
              <MaterialCommunityIcons name={tab.icon} size={24} color={color} />
              <AppText variant="labelMd" color={color}>
                {tab.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  dock: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 68,
    borderRadius: radius.full,
    backgroundColor: 'rgba(255,251,243,0.96)',
    paddingHorizontal: 6,
    ...cardShadow,
    shadowOpacity: 0.12,
  },
  slot: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, height: '100%' },
  focusButton: {
    width: 66,
    height: 66,
    borderRadius: 33,
    marginTop: -30,
    backgroundColor: colors.orange,
    borderBottomWidth: 4,
    borderBottomColor: colors.orangeDark,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
    shadowOpacity: 0.2,
  },
});
