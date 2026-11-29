import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { useGameStore } from '@/store/useGameStore';
import { colors } from '@/theme';

/** The 5 main tabs. First-time users are sent to onboarding instead. */
export default function TabsLayout() {
  const hasOnboarded = useGameStore((s) => s.hasOnboarded);
  if (!hasOnboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="habits" />
      <Tabs.Screen name="focus" />
      <Tabs.Screen name="shop" />
      <Tabs.Screen name="stats" />
    </Tabs>
  );
}
