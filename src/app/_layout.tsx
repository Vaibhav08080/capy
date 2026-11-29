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
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { useFonts } from 'expo-font';
import { router, Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { RewardLayer } from '@/components/fx/RewardLayer';
import { showToast, ToastHost } from '@/components/Toast';
import { useHydrated } from '@/store/selectors';
import { cancelFocusDone, scheduleDailyReminder } from '@/lib/reminders';
import { msUntilMidnight, refreshToday } from '@/store/clock';
import { elapsedSeconds, sessionIsOver, useGameStore } from '@/store/useGameStore';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ NunitoSans_600SemiBold, NunitoSans_700Bold, NunitoSans_800ExtraBold, NunitoSans_900Black, Fredoka_600SemiBold, Fredoka_700Bold });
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
        <Stack.Screen name="postcard" options={{ animation: 'fade_from_bottom' }} />
        <Stack.Screen name="journey" options={{ animation: 'slide_from_left' }} />
        <Stack.Screen name="habit-editor" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
      <RewardLayer />
      <ToastHost />
    </GestureHandlerRootView>
  );
}

/**
 * Runs in the background of every screen:
 *  - on open / resume / local midnight: refresh "today", roll the day over (streak protection)
 *  - finishes a timer that ran out while you were on another screen or away
 *  - Strict mode: leaving the app for more than 10s ends the session, wherever you are
 */
const STRICT_GRACE_MS = 10_000;

function AppLifecycle() {
  const pathname = usePathname();
  const pathRef = useRef(pathname);
  pathRef.current = pathname;
  const session = useGameStore((s) => s.activeSession);

  useEffect(() => {
    const check = () => {
      refreshToday();
      const s = useGameStore.getState();
      if (!s.hasOnboarded) return;
      s.dailyRollover();
      const a = s.activeSession;
      if (!a) return;
      if (a.strict && a.backgroundedAt && Date.now() - a.backgroundedAt > STRICT_GRACE_MS) {
        s.giveUpSession();
        cancelFocusDone();
        showToast('You wandered off, so I stopped the timer. Your minutes are saved.');
        return;
      }
      if (a.backgroundedAt) s.markBackgrounded(null);
      // the session screen finishes its own timer; elsewhere we do it here
      if (sessionIsOver(a) && pathRef.current !== '/session') {
        if (s.finishSession()) router.push('/reward');
      }
    };
    check();
    // keep the daily nudge in sync (new install of the same save, rename, new line of the day)
    const st0 = useGameStore.getState();
    if (st0.reminderHour !== null) scheduleDailyReminder(st0.reminderHour, st0.capyName);
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') check();
      else if (st === 'background' && useGameStore.getState().activeSession?.strict) useGameStore.getState().markBackgrounded(Date.now());
    });
    // wake up at local midnight
    let midnight: ReturnType<typeof setTimeout>;
    const arm = () => {
      midnight = setTimeout(() => {
        check();
        arm();
      }, msUntilMidnight());
    };
    arm();
    return () => {
      sub.remove();
      clearTimeout(midnight);
    };
  }, []);

  // re-check on navigation (e.g. leaving the session screen after the time ran out)
  useEffect(() => {
    const s = useGameStore.getState();
    const a = s.activeSession;
    if (a && sessionIsOver(a) && pathname !== '/session' && s.finishSession()) router.push('/reward');
  }, [pathname]);

  // a running timer that ends while you're on another screen
  useEffect(() => {
    if (!session || session.mode !== 'timer' || session.pausedAt) return;
    const left = session.plannedSeconds - elapsedSeconds(session);
    const t = setTimeout(() => {
      const s = useGameStore.getState();
      if (s.activeSession && sessionIsOver(s.activeSession) && pathRef.current !== '/session' && s.finishSession()) router.push('/reward');
    }, Math.max(0, left) * 1000 + 300);
    return () => clearTimeout(t);
  }, [session]);

  return null;
}
