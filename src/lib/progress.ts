/**
 * Pure game rules (no React, no store) — easy to read, tweak and test.
 */
import type { Habit } from '@/store/types';
import { addDays, daysBetween, type DayKey, todayKey, weekdayIndex, weekOf } from './dates';

// ───────────────────────── Levels ─────────────────────────

export const XP_PER_LEVEL = 200;

const TITLES = ['Newcomer', 'Puddle Paddler', 'Spring Sitter', 'Onsen Regular', 'Steam Whisperer', 'Island Keeper', 'Yuzu Sage', 'Island Elder'];

export function levelInfo(totalXp: number) {
  const level = Math.floor(Math.max(0, totalXp) / XP_PER_LEVEL) + 1;
  const xpIntoLevel = Math.max(0, totalXp) % XP_PER_LEVEL;
  return {
    level,
    title: TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))],
    xpIntoLevel,
    xpForNext: XP_PER_LEVEL,
    progress: xpIntoLevel / XP_PER_LEVEL,
  };
}

// ───────────────────────── Rewards ─────────────────────────

export const HABIT_REWARD = { oranges: 5, xp: 10 };
/** Extra oranges the first time all of today's habits are done. */
export const ALL_DONE_BONUS = 20;
/** You can fix check-ins up to this many days back (XP only, no oranges). */
export const BACKFILL_DAYS = 2;

export const MAX_REWARDED_MINUTES = 120;
export const STOPWATCH_LIMIT_MIN = 180;

/** Focus: 1 orange + 2 XP per minute, capped. Strict mode gives 1.5x. */
export function focusReward(minutes: number, strict: boolean) {
  const m = Math.min(MAX_REWARDED_MINUTES, Math.max(0, minutes));
  const mult = strict ? 1.5 : 1;
  return { oranges: Math.round(m * mult), xp: Math.round(m * 2 * mult) };
}

/** Longer sessions attract friends more often: 1% per 5 minutes, max 15%. */
export function friendChance(minutes: number) {
  return Math.min(0.15, Math.floor(minutes / 5) * 0.01);
}
/** After this many completed sessions without a friend, one is guaranteed. */
export const FRIEND_PITY = 8;
/** Focus shorter than this still pays oranges, but doesn't attract friends or move the story. */
export const MIN_FRIEND_MINUTES = 10;

// ───────────────────────── Habit schedule ─────────────────────────

/**
 * Is a habit scheduled on a day?
 *  - daily   → selected weekdays
 *  - everyN  → every N days from creation
 *  - perWeek → every day is "allowed"; progress is counted per week instead
 */
export function isHabitDue(habit: Habit, day: DayKey): boolean {
  if (day < habit.createdOn) return false;
  switch (habit.repeat.type) {
    case 'daily':
      return habit.repeat.weekdays.includes(weekdayIndex(day));
    case 'everyN':
      return daysBetween(habit.createdOn, day) % habit.repeat.n === 0;
    case 'perWeek':
      return true;
  }
}

export function weeklyCount(habit: Habit, day: DayKey, completions: Record<DayKey, string[]>) {
  return weekOf(day).filter((d) => completions[d]?.includes(habit.id)).length;
}

/** Does this habit still need doing today? (weekly habits stop once their target is met) */
export function isHabitOpen(habit: Habit, day: DayKey, completions: Record<DayKey, string[]>) {
  if (!isHabitDue(habit, day)) return false;
  if (habit.repeat.type !== 'perWeek') return true;
  const doneToday = completions[day]?.includes(habit.id) ?? false;
  return doneToday || weeklyCount(habit, day, completions) < habit.repeat.timesPerWeek;
}

export function describeRepeat(habit: Habit): string {
  const r = habit.repeat;
  if (r.type === 'daily') {
    if (r.weekdays.length === 7) return 'Every day';
    if (r.weekdays.join() === '0,1,2,3,4') return 'Weekdays';
    if (r.weekdays.join() === '5,6') return 'Weekends';
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return r.weekdays.map((i) => names[i]).join(' · ');
  }
  if (r.type === 'everyN') return `Every ${r.n} days`;
  return `${r.timesPerWeek}× a week`;
}

// ───────────────────────── Streaks ─────────────────────────

/** A day counts if the user did anything: a habit, a finished focus session, or a Hot-Spring Day (freeze). */
export function activeDaySet(completions: Record<DayKey, string[]>, focusDays: DayKey[], frozenDays: DayKey[] = []): Set<DayKey> {
  const set = new Set<DayKey>([...focusDays, ...frozenDays]);
  for (const [day, ids] of Object.entries(completions)) if (ids.length > 0) set.add(day);
  return set;
}

/** Consecutive active days ending today (today not done yet doesn't break it). */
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
 * A habit's own streak.
 *  - daily/everyN: consecutive scheduled days done (unscheduled days are skipped, skips are forgiven)
 *  - perWeek: consecutive weeks where the target was met (returned in weeks)
 */
export function habitStreak(
  habit: Habit,
  completions: Record<DayKey, string[]>,
  skips: Record<DayKey, string[]> = {},
  today = todayKey(),
): { count: number; unit: 'day' | 'week' } {
  if (habit.repeat.type === 'perWeek') {
    const target = habit.repeat.timesPerWeek;
    let count = 0;
    let weekDay = today;
    for (let i = 0; i < 104; i++) {
      const met = weeklyCount(habit, weekDay, completions) >= target;
      if (met) count++;
      else if (i > 0) break; // the current week can still be in progress
      weekDay = addDays(weekDay, -7);
      if (weekOf(weekDay)[6] < habit.createdOn) break;
    }
    return { count, unit: 'week' };
  }
  let count = 0;
  for (let i = 0; i < 366; i++) {
    const day = addDays(today, -i);
    if (day < habit.createdOn) break;
    if (completions[day]?.includes(habit.id)) count++;
    else if (i > 0 && isHabitDue(habit, day) && !skips[day]?.includes(habit.id)) break;
  }
  return { count, unit: 'day' };
}

/** Share of scheduled days (since creation, last `days` days) that were done. Weekly habits: share of weeks met. */
export function consistency(habit: Habit, completions: Record<DayKey, string[]>, days = 30, today = todayKey()) {
  if (habit.repeat.type === 'perWeek') {
    const weeks = Math.max(1, Math.ceil(Math.min(days, daysBetween(habit.createdOn, today) + 1) / 7));
    let met = 0;
    for (let w = 0; w < weeks; w++) if (weeklyCount(habit, addDays(today, -7 * w), completions) >= habit.repeat.timesPerWeek) met++;
    return met / weeks;
  }
  let due = 0;
  let done = 0;
  for (let i = 0; i < days; i++) {
    const day = addDays(today, -i);
    if (day < habit.createdOn) break;
    if (!isHabitDue(habit, day)) continue;
    due++;
    if (completions[day]?.includes(habit.id)) done++;
  }
  return due ? done / due : 0;
}
