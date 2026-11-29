import type { DayKey } from '@/lib/dates';

// ───────────────────────── Habits ─────────────────────────

export type TimeOfDay = 'morning' | 'afternoon' | 'night';

export type HabitRepeat =
  | { type: 'daily'; weekdays: number[] } // 0 = Mon … 6 = Sun
  | { type: 'everyN'; n: number }
  | { type: 'perWeek'; timesPerWeek: number };

export type Habit = {
  id: string;
  name: string;
  emoji: string;
  tint: string; // background colour of the icon bubble
  repeat: HabitRepeat;
  timeOfDay: TimeOfDay;
  createdOn: DayKey;
};

// ───────────────────────── Focus ─────────────────────────

export type FocusMode = 'timer' | 'stopwatch';

/** A focus session that is currently running (or paused). Stored so it survives app restarts. */
export type ActiveSession = {
  intention: string;
  mode: FocusMode;
  plannedSeconds: number; // 0 for stopwatch
  hardcore: boolean;
  startedAt: number; // ms timestamp
  pausedAt: number | null; // ms timestamp while paused
  pausedTotalMs: number; // all time spent paused so far
};

export type FocusSession = {
  id: string;
  day: DayKey;
  intention: string;
  minutes: number;
  completed: boolean; // false = given up
  hardcore: boolean;
  note?: string;
};

/** What the reward screen shows after a session. */
export type SessionReward = {
  sessionId: string;
  minutes: number;
  oranges: number;
  xp: number;
  newFriendId: string | null;
};

// ───────────────────────── Island ─────────────────────────

/** One decoration placed on the island. x/y are 0..1 relative to the island image. */
export type PlacedItem = {
  uid: string;
  itemId: string;
  x: number;
  y: number;
  flipped: boolean;
};
