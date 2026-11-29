/**
 * Daily challenge — one small bonus goal per day, picked from the date.
 * It's checked automatically (no "claim" button): when the goal is met, the oranges arrive.
 */
import type { DayKey } from '@/lib/dates';

/** The bits of state a challenge needs to check itself (kept loose so this file stays simple). */
type S = {
  habits: { id: string }[];
  completions: Record<string, string[]>;
  sessions: { day: DayKey; minutes: number; completed: boolean }[];
  lastPetDay: DayKey | null;
  answers: { day: DayKey }[];
  todos: { done: boolean; doneOn?: DayKey }[];
  placed: unknown[];
  checkTimes?: Record<string, number>;
};

export type Challenge = {
  id: string;
  title: string;
  hint: string;
  reward: number;
  /** Is it done today? */
  done: (s: S, today: DayKey) => boolean;
  /** Only offered when it makes sense (e.g. you have 2+ habits). */
  fits?: (s: S) => boolean;
};

const checksToday = (s: S, d: DayKey) => (s.completions[d] ?? []).length;
const focusToday = (s: S, d: DayKey) => s.sessions.filter((x) => x.day === d && x.completed).reduce((n, x) => n + x.minutes, 0);

export const CHALLENGES: Challenge[] = [
  { id: 'two-checks', title: 'Check off 2 habits', hint: 'Any two. Small ones count.', reward: 15, done: (s, d) => checksToday(s, d) >= 2, fits: (s) => s.habits.length >= 2 },
  { id: 'all-habits', title: 'Finish every habit today', hint: 'The whole list. You\'ve got this.', reward: 25, done: (s, d) => s.habits.length > 0 && checksToday(s, d) >= s.habits.length, fits: (s) => s.habits.length >= 1 && s.habits.length <= 5 },
  { id: 'focus-15', title: 'Focus for 15 minutes', hint: 'One quiet soak.', reward: 15, done: (s, d) => focusToday(s, d) >= 15 },
  { id: 'focus-30', title: 'Focus for 30 minutes total', hint: 'Can be two short ones.', reward: 25, done: (s, d) => focusToday(s, d) >= 30 },
  { id: 'pet', title: 'Pet Mochi', hint: 'Tap him on the island. He likes it.', reward: 10, done: (s, d) => s.lastPetDay === d },
  { id: 'question', title: 'Answer Mochi\'s question', hint: 'It\'s on the island screen.', reward: 10, done: (s, d) => s.answers.some((a) => a.day === d) },
  { id: 'todo', title: 'Finish a to-do', hint: 'Anything on your to-do list.', reward: 10, done: (s, d) => s.todos.some((t) => t.done && t.doneOn === d) },
  { id: 'check-focus', title: 'A habit and a focus session', hint: 'One of each.', reward: 20, done: (s, d) => checksToday(s, d) >= 1 && focusToday(s, d) >= 10 },
];

export function getChallenge(id: string) {
  return CHALLENGES.find((c) => c.id === id);
}

/** Today's challenge: picked from the date among the ones that fit you. */
export function challengeFor(day: DayKey, s: S): Challenge {
  const pool = CHALLENGES.filter((c) => !c.fits || c.fits(s));
  let t = (Number(day.replace(/-/g, '')) + 0x9e3779b9) | 0;
  t = Math.imul(t ^ (t >>> 16), 0x45d9f3b);
  t ^= t >>> 16;
  return pool[(t >>> 0) % pool.length];
}
