import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { feedback } from '@/lib/feedback';
import { colors, radius, softShadow } from '@/theme';
import { AppText } from './AppText';
import type { IconName } from './ui';

const TABS: Record<string, { label: string; icon: IconName; iconOn: IconName }> = {
  index: { label: 'Island', icon: 'island', iconOn: 'island' },
  habits: { label: 'Habits', icon: 'checkbox-marked-circle-outline', iconOn: 'checkbox-marked-circle' },
  focus: { label: 'Focus', icon: 'timer-outline', iconOn: 'timer' },
};

/** Three tabs, one calm floating dock. */
export function TabBar({ state, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 10) }]} pointerEvents="box-none">
      <View style={styles.dock}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;
          const color = focused ? colors.brownDark : colors.textSoft;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={tab.label}
              onPress={() => {
                if (!focused) {
                  feedback.soft();
                  navigateToTab(route.key);
                }
              }}
              style={styles.slot}
            >
              <View style={[styles.iconWrap, focused && styles.iconWrapOn]}>
                <MaterialCommunityIcons name={focused ? tab.iconOn : tab.icon} size={22} color={color} />
              </View>
              <AppText variant="caption" color={color}>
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
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 40 },
  dock: { flexDirection: 'row', height: 64, borderRadius: radius.full, backgroundColor: colors.cream, ...softShadow, shadowOpacity: 0.12 },
  slot: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 1 },
  iconWrap: { width: 44, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  iconWrapOn: { backgroundColor: colors.creamMid },
});
