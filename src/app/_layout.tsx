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
import { isDark } from '@/theme/colors';
import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { RewardLayer } from '@/components/fx/RewardLayer';
import { showToast, ToastHost } from '@/components/Toast';
import { useHydrated } from '@/store/selectors';
import { playSound } from '@/lib/sound';
import { updateWidget } from '@/widget/update';
import { mochiReact } from '@/store/mochiBus';
import { cancelFocusDone, hideRunningSession, scheduleDailyReminder, showRunningSession, syncHabitReminders } from '@/lib/reminders';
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
      <StatusBar style={isDark ? "light" : "dark"} />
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
        <Stack.Screen name="break" options={{ animation: 'fade', gestureEnabled: false }} />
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
      if (st === 'active') {
        hideRunningSession();
        check();
      } else if (st === 'background') {
        const g = useGameStore.getState();
        const a = g.activeSession;
        if (a?.strict) g.markBackgrounded(Date.now());
        // a quiet note with the end time while you're away from the app
        if (a) showRunningSession(g.capyName, a.mode === 'timer' ? Math.max(0, a.plannedSeconds - elapsedSeconds(a)) : null, !!a.pausedAt);
      }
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

  // daily challenge: checked whenever something that could finish it changes
  useEffect(() => {
    const check = () => {
      const st = useGameStore.getState();
      if (!st.hasOnboarded) return;
      const paid = st.checkChallenge();
      if (paid > 0) {
        playSound('chime');
        mochiReact('excited');
        showToast(`Daily challenge done! ${paid} oranges washed up.`);
      }
    };
    check();
    return useGameStore.subscribe((st, prev) => {
      if (st.completions !== prev.completions || st.sessions !== prev.sessions || st.lastPetDay !== prev.lastPetDay || st.answers !== prev.answers || st.todos !== prev.todos) check();
    });
  }, []);

  // Android home-screen widget: redraw when today's progress changes
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    return useGameStore.subscribe((st, prev) => {
      if (st.completions !== prev.completions || st.habits !== prev.habits || st.skips !== prev.skips) setTimeout(updateWidget, 600); // after the save is written
    });
  }, []);

  // keep each habit's reminder scheduled (re-done whenever habits change)
  const habits = useGameStore((s) => s.habits);
  useEffect(() => {
    if (habits.some((h) => h.reminder)) syncHabitReminders(habits);
    else syncHabitReminders([]);
  }, [habits]);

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
