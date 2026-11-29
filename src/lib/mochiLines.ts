/**
 * Mochi's voice: calm, warm, a little sleepy. Short (≤ 60 chars), never guilt-tripping.
 * Lines are picked from what's actually going on, so they feel authored, not random.
 */
import type { TimeOfDay } from '@/components/island/IslandScene';

type Context = {
  name: string; // user's capybara name (unused in lines spoken BY Mochi, kept for future)
  time: TimeOfDay;
  open: number; // habits left today
  total: number;
  streak: number;
  daysAway: number; // days since last activity
  hasHabits: boolean;
};

const pick = <T,>(arr: T[], seed: number) => arr[seed % arr.length];

export function greeting(c: Context, seed = new Date().getDate()): string {
  if (!c.hasHabits) return 'Want to grow something together? Add a habit.';
  if (c.daysAway >= 2) return pick(["You're back! I kept the water warm.", 'There you are. I saved you a spot.'], seed);
  if (c.total > 0 && c.open === 0) {
    return c.time === 'night'
      ? pick(['All done. Time to float and dream.', 'Good day. My eyes are heavy… zzz'], seed)
      : pick(["All done. Let's just float for a bit.", 'Everything done! The water feels extra warm.'], seed);
  }
  if (c.streak >= 3 && seed % 3 === 0) return `${c.streak} days in a row. My heart is warm.`;
  if (c.time === 'night') return pick(['Getting sleepy… one more little thing?', 'Night soak time. No rush at all.'], seed);
  if (c.time === 'evening') return pick([`${c.open} left today. Slowly is fine.`, 'Evening breeze is nice. Want to finish up?'], seed);
  return pick([`${c.open} little things today. No rush.`, "Good morning! The water's perfect.", 'I balanced this orange all night. Your turn.'], seed);
}
