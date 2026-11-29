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
  tint: string;
  repeat: HabitRepeat;
  timeOfDay: TimeOfDay;
  createdOn: DayKey;
  /** Optional reminder time for this habit (local time). */
  reminder?: { hour: number; minute: number } | null;
};

// ───────────────────────── Focus ─────────────────────────

export type FocusMode = 'timer' | 'stopwatch';

/** The running (or paused) session. Saved, so it survives the app closing. */
export type ActiveSession = {
  intention: string;
  mode: FocusMode;
  plannedSeconds: number; // 0 for stopwatch
  strict: boolean; // leaving the app for >10s ends the session
  startedAt: number;
  pausedAt: number | null;
  pausedTotalMs: number;
  /** Strict mode: when the app went to the background (null while open). */
  backgroundedAt?: number | null;
};

export type FocusSession = {
  id: string;
  day: DayKey; // the day it STARTED
  intention: string;
  minutes: number;
  completed: boolean;
  strict: boolean;
  note?: string;
};

export type SessionReward = {
  sessionId: string;
  minutes: number;
  oranges: number;
  xp: number;
  newFriendId: string | null;
  leveledUpTo: number | null;
};

// ───────────────────────── Island ─────────────────────────

export type PlacedItem = {
  uid: string;
  itemId: string;
  x: number; // 0..1 of the island frame
  y: number;
  flipped: boolean;
};

/** Result of checking a habit — the UI uses it to animate oranges / celebrate. */
export type ToggleResult = {
  done: boolean;
  oranges: number; // gained (+) or taken back (-)
  allDoneBonus: boolean;
  leveledUpTo: number | null;
};

// ───────────────────────── Relationship ─────────────────────────

export type Mail = { id: string; from: string; text: string; gift?: string; day: DayKey; opened: boolean };
export type QuestionAnswer = { qid: string; label: string; day: DayKey; calledBack: boolean };

export type Todo = { id: string; text: string; done: boolean; createdOn: DayKey; doneOn?: DayKey };
