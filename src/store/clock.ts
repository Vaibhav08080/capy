/**
 * "What day is it?" as app state, so screens update at midnight instead of
 * staying stuck on the day they were opened. AppLifecycle (in _layout) calls
 * refreshToday() at local midnight and whenever the app comes back.
 */
import { create } from 'zustand';

import { todayKey, type DayKey } from '@/lib/dates';

export const useClock = create<{ today: DayKey }>(() => ({ today: todayKey() }));

export function refreshToday() {
  const today = todayKey();
  if (useClock.getState().today !== today) useClock.setState({ today });
}

/** Today's DayKey; re-renders the component when the day changes. */
export function useToday(): DayKey {
  return useClock((s) => s.today);
}

/** Milliseconds until the next local midnight (+1s of slack). */
export function msUntilMidnight(now = new Date()) {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
  return next.getTime() - now.getTime();
}
