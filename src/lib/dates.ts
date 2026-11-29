/**
 * Date helpers.
 *
 * We store days as "YYYY-MM-DD" strings (a "DayKey") in the user's LOCAL time.
 * Strings are easy to persist, compare and use as object keys.
 */
export type DayKey = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function toDayKey(date: Date): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function fromDayKey(key: DayKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d); // local midnight
}

export function todayKey(): DayKey {
  return toDayKey(new Date());
}

export function addDays(key: DayKey, amount: number): DayKey {
  const date = fromDayKey(key);
  date.setDate(date.getDate() + amount);
  return toDayKey(date);
}

/** Whole days from `a` to `b` (b - a). Safe across daylight-saving changes. */
export function daysBetween(a: DayKey, b: DayKey): number {
  const ms = fromDayKey(b).getTime() - fromDayKey(a).getTime();
  return Math.round(ms / 86_400_000);
}

/** 0 = Monday … 6 = Sunday (the design's week starts on Monday). */
export function weekdayIndex(key: DayKey): number {
  return (fromDayKey(key).getDay() + 6) % 7;
}

/** The 7 day keys of the week (Mon→Sun) that contains `key`. */
export function weekOf(key: DayKey): DayKey[] {
  const monday = addDays(key, -weekdayIndex(key));
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export const WEEKDAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export function formatLongDate(key: DayKey): string {
  return fromDayKey(key).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
}

export function monthName(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'long' });
}

/** 125 → "02:05", 3725 → "1:02:05" */
export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}

/** "Nov 29" */
export function formatShortDate(key: DayKey): string {
  return fromDayKey(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** 381 seconds → "6m 21s" */
export function formatShortDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
}

/** "Good morning" etc. — used for tiny bits of personality. */
export function partOfDay(date = new Date()): 'morning' | 'afternoon' | 'night' {
  const h = date.getHours();
  if (h < 12) return 'morning';
  if (h < 18) return 'afternoon';
  return 'night';
}

/** 1 → "1 Day", 5 → "5 Days" */
export function dayCount(n: number): string {
  return `${n} ${n === 1 ? 'Day' : 'Days'}`;
}
