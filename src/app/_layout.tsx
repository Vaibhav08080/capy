/**
 * Root layout — runs once at startup:
 *  1. loads fonts + the saved game (splash stays up meanwhile)
 *  2. daily rollover (streak protection) and finishing timers that ran out while closed
 *  3. the navigation stack + global layers (flying oranges, celebrations, toasts)
 */
import { NunitoSans_600SemiBold } from '@expo-google-fonts/nunito-sans/600SemiBold';
import { NunitoSans_700Bold } from '@expo-google-fonts/nunito-sans/700Bold';
import { NunitoSans_800ExtraBold } from '@expo-google-fonts/nunito-sans/800ExtraBold';
import { NunitoSans_900Black } from '@expo-google-fonts/nunito-sans/900Black';
import { useFonts } from 'expo-font';
import { router, Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { RewardLayer } from '@/components/fx/RewardLayer';
import { ToastHost } from '@/components/Toast';
import { useHydrated } from '@/store/selectors';
import { sessionIsOver, useGameStore } from '@/store/useGameStore';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ NunitoSans_600SemiBold, NunitoSans_700Bold, NunitoSans_800ExtraBold, NunitoSans_900Black });
  const hydrated = useHydrated();
  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style="dark" />
      <AppLifecycle />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="session" options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
        <Stack.Screen name="reward" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="friend-reveal" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="decorate" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="story" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="journey" options={{ animation: 'slide_from_left' }} />
        <Stack.Screen name="habit-editor" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
      <RewardLayer />
      <ToastHost />
    </GestureHandlerRootView>
  );
}

/** On open and every time the app comes back: roll the day over, finish timers that ran out. */
function AppLifecycle() {
  const pathname = usePathname();
  useEffect(() => {
    const check = () => {
      const s = useGameStore.getState();
      if (!s.hasOnboarded) return;
      s.dailyRollover();
      const session = s.activeSession;
      // the session screen finishes its own timer; elsewhere we do it here
      if (session && sessionIsOver(session) && pathname !== '/session') {
        if (s.finishSession()) router.push('/reward');
      }
    };
    check();
    const sub = AppState.addEventListener('change', (st) => st === 'active' && check());
    return () => sub.remove();
  }, [pathname]);
  return null;
}
