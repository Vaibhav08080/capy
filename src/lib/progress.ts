/**
 * Pure game-math helpers (no React, no store) so they are easy to read and test.
 */
import { addDays, daysBetween, type DayKey, todayKey, weekdayIndex, weekOf } from './dates';
import type { Habit } from '@/store/types';

// ───────────────────────── Levels ─────────────────────────

/** Every level needs the same amount of XP — simple and predictable. */
export const XP_PER_LEVEL = 200;

export function levelInfo(totalXp: number) {
  const level = Math.floor(totalXp / XP_PER_LEVEL) + 1;
  const xpIntoLevel = totalXp % XP_PER_LEVEL;
  return {
    level,
    xpIntoLevel,
    xpForNext: XP_PER_LEVEL,
    progress: xpIntoLevel / XP_PER_LEVEL, // 0..1
  };
}

// ───────────────────────── Rewards ─────────────────────────

export const HABIT_REWARD = { oranges: 10, xp: 10 };

/** Focus reward: 1 orange + 2 XP per minute. Hardcore mode gives 1.5x. */
export function focusReward(minutes: number, hardcore: boolean) {
  const multiplier = hardcore ? 1.5 : 1;
  return {
    oranges: Math.round(minutes * multiplier),
    xp: Math.round(minutes * 2 * multiplier),
  };
}

/** Chance that a completed focus session attracts a new capybara friend. */
export const FRIEND_DROP_CHANCE = 0.15;

// ───────────────────────── Habit schedule ─────────────────────────

/**
 * Should this habit appear on a given day?
 *  - daily    → on the selected weekdays
 *  - everyN   → every N days, counted from the day it was created
 *  - perWeek  → every day, until the weekly target is reached
 */
export function isHabitDue(habit: Habit, day: DayKey, completions: Record<DayKey, string[]>): boolean {
  if (day < habit.createdOn) return false;

  switch (habit.repeat.type) {
    case 'daily':
      return habit.repeat.weekdays.includes(weekdayIndex(day));

    case 'everyN':
      return daysBetween(habit.createdOn, day) % habit.repeat.n === 0;

    case 'perWeek': {
      const doneToday = completions[day]?.includes(habit.id) ?? false;
      if (doneToday) return true; // keep showing it so it can be un-checked
      const doneThisWeek = weekOf(day).filter((d) => completions[d]?.includes(habit.id)).length;
      return doneThisWeek < habit.repeat.timesPerWeek;
    }
  }
}

export function describeRepeat(habit: Habit): string {
  const r = habit.repeat;
  if (r.type === 'daily') {
    if (r.weekdays.length === 7) return 'Daily';
    if (r.weekdays.join() === '0,1,2,3,4') return 'Weekdays';
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return r.weekdays.map((i) => names[i]).join(', ');
  }
  if (r.type === 'everyN') return `Every ${r.n} days`;
  return `${r.timesPerWeek}x / week`;
}

// ───────────────────────── Streaks ─────────────────────────

/** Days on which the user did *something* (a habit or a finished focus session). */
export function activeDaySet(completions: Record<DayKey, string[]>, focusDays: DayKey[]): Set<DayKey> {
  const set = new Set<DayKey>(focusDays);
  for (const [day, ids] of Object.entries(completions)) {
    if (ids.length > 0) set.add(day);
  }
  return set;
}

/**
 * Current streak = consecutive active days ending today.
 * If today isn't done *yet*, the streak from yesterday still counts (it's not broken until midnight).
 */
export function currentStreak(active: Set<DayKey>, today: DayKey = todayKey()): number {
  let day = active.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (active.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}

export function bestStreak(active: Set<DayKey>): number {
  const days = [...active].sort();
  let best = 0;
  let run = 0;
  let prev: DayKey | null = null;
  for (const day of days) {
    run = prev && daysBetween(prev, day) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    prev = day;
  }
  return best;
}

/**
 * How many times in a row a habit was done on the days it was *due*.
 * Days when the habit wasn't scheduled are skipped, so "Mon/Wed/Fri" habits
 * don't lose their streak on Tuesday. Today never breaks the streak.
 */
export function habitStreak(habit: Habit, completions: Record<DayKey, string[]>, today = todayKey()): number {
  let streak = 0;
  for (let i = 0; i < 366; i++) {
    const day = addDays(today, -i);
    if (day < habit.createdOn) break;
    const done = completions[day]?.includes(habit.id) ?? false;
    if (done) {
      streak++;
    } else if (i > 0 && isHabitDue(habit, day, completions)) {
      break; // a missed due day (not today) ends the streak
    }
  }
  return streak;
}
