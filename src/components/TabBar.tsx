import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { feedback } from '@/lib/feedback';
import { colors, radius, softShadow } from '@/theme';
import { AppText } from './AppText';

const TABS: Record<string, { label: string; icon: 'island' | 'habits' | 'focus' }> = {
  index: { label: 'Island', icon: 'island' },
  habits: { label: 'Habits', icon: 'habits' },
  focus: { label: 'Focus', icon: 'focus' },
};

/** Hand-drawn tab icons in the same outline style as the island art. */
function TabIcon({ kind, on }: { kind: 'island' | 'habits' | 'focus'; on: boolean }) {
  const ink = on ? '#5E3D22' : '#A0907F';
  const sw = { stroke: ink, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={28} height={26} viewBox="0 0 28 26">
      {kind === 'island' && (
        <>
          <Path d="M3 21 C6 16 22 16 25 21 Z" fill={on ? '#F5DFAE' : 'none'} {...sw} />
          <Path d="M14 18 C14 13 13 9 11 6" fill="none" {...sw} />
          <Path d="M11 6 C8 4 5 5 4 7 M11 6 C13 3 17 3 19 5 M11 6 C10 3 11 1 13 1" fill="none" {...sw} />
          {on && <Circle cx={11} cy={7} r={1.6} fill="#FF9F43" />}
          <Path d="M1 24 C4 23 6 25 9 24 C12 23 14 25 17 24 C20 23 22 25 27 24" fill="none" stroke={on ? '#5CC3BD' : ink} strokeWidth={1.6} strokeLinecap="round" />
        </>
      )}
      {kind === 'habits' && (
        <>
          <Rect x={4} y={3} width={20} height={20} rx={6} fill={on ? '#C9EBC9' : 'none'} {...sw} />
          <Path d="M9 13 L13 17 L20 8" fill="none" {...sw} strokeWidth={2.2} />
          {on && <Path d="M20 3 C22 0 26 1 26 4 C23 5 21 5 20 3 Z" fill="#8FD6A0" stroke={ink} strokeWidth={1.2} />}
        </>
      )}
      {kind === 'focus' && (
        <>
          <Path d="M6 12 L22 12 L20 22 C19 24 9 24 8 22 Z" fill={on ? '#9FE6E0' : 'none'} {...sw} />
          <Path d="M22 14 C25 14 26 18 22 19" fill="none" {...sw} />
          <Path d="M10 9 C9 7 11 6 10 3 M14 9 C13 7 15 6 14 3 M18 9 C17 7 19 6 18 3" fill="none" {...sw} strokeWidth={1.5} />
        </>
      )}
    </Svg>
  );
}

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
                <TabIcon kind={tab.icon} on={focused} />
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
  iconWrap: { width: 48, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  iconWrapOn: { backgroundColor: colors.creamMid },
});
