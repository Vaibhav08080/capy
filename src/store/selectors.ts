/**
 * Derived values (level, streaks…) computed from the store.
 * Wrapped in hooks + useMemo so they're only recalculated when their inputs change.
 */
import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { todayKey } from '@/lib/dates';
import { activeDaySet, bestStreak, currentStreak, isHabitDue, levelInfo } from '@/lib/progress';
import { useGameStore } from './useGameStore';

/** True once the saved game has been loaded from storage. */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(useGameStore.persist.hasHydrated());
  useEffect(() => {
    const unsub = useGameStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useGameStore.persist.hasHydrated());
    return unsub;
  }, []);
  return hydrated;
}

export function useLevel() {
  const xp = useGameStore((s) => s.xp);
  return useMemo(() => levelInfo(xp), [xp]);
}

export function useStreaks() {
  const { completions, sessions } = useGameStore(
    useShallow((s) => ({ completions: s.completions, sessions: s.sessions })),
  );
  return useMemo(() => {
    const focusDays = sessions.filter((x) => x.completed).map((x) => x.day);
    const active = activeDaySet(completions, focusDays);
    return { current: currentStreak(active), best: bestStreak(active), activeDays: active };
  }, [completions, sessions]);
}

/** Habits due on a day + how many are done. */
export function useDayProgress(day: string = todayKey()) {
  const { habits, completions } = useGameStore(
    useShallow((s) => ({ habits: s.habits, completions: s.completions })),
  );
  return useMemo(() => {
    const due = habits.filter((h) => isHabitDue(h, day, completions));
    const doneIds = completions[day] ?? [];
    const done = due.filter((h) => doneIds.includes(h.id));
    return { due, done, doneIds, total: due.length, doneCount: done.length };
  }, [habits, completions, day]);
}
