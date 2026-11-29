/**
 * Derived values (level, streaks, today's habits). Memoized, so they only
 * recalculate when the data they depend on changes.
 */
import { useEffect, useMemo, useState } from 'react';
import { useShallow } from 'zustand/react/shallow';

import { todayKey } from '@/lib/dates';
import { activeDaySet, bestStreak, currentStreak, isHabitOpen, levelInfo } from '@/lib/progress';
import { useGameStore } from './useGameStore';

/** True once the saved game has loaded from storage. */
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
  const { completions, sessions, frozenDays } = useGameStore(
    useShallow((s) => ({ completions: s.completions, sessions: s.sessions, frozenDays: s.frozenDays })),
  );
  return useMemo(() => {
    const focusDays = sessions.filter((x) => x.completed).map((x) => x.day);
    const active = activeDaySet(completions, focusDays, frozenDays);
    return { current: currentStreak(active), best: bestStreak(active), active };
  }, [completions, sessions, frozenDays]);
}

/** Habits that are open on a day, and which are done/skipped. */
export function useDayHabits(day: string = todayKey()) {
  const { habits, completions, skips } = useGameStore(
    useShallow((s) => ({ habits: s.habits, completions: s.completions, skips: s.skips })),
  );
  return useMemo(() => {
    const open = habits.filter((h) => isHabitOpen(h, day, completions));
    const doneIds = completions[day] ?? [];
    const skipIds = skips[day] ?? [];
    const counted = open.filter((h) => !skipIds.includes(h.id));
    const doneCount = counted.filter((h) => doneIds.includes(h.id)).length;
    return { open, doneIds, skipIds, total: counted.length, doneCount, progress: counted.length ? doneCount / counted.length : 0 };
  }, [habits, completions, skips, day]);
}
