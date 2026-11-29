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
  /** Story stage: 0 = the spring is still cold. */
  stage: number;
};

const things = (n: number) => `${n} little thing${n === 1 ? '' : 's'}`;

const pick = <T,>(arr: T[], seed: number) => arr[seed % arr.length];

export function greeting(c: Context, seed = new Date().getDate()): string {
  const cold = c.stage === 0;
  if (!c.hasHabits) return "The spring's cold. Got one small thing we could try?";
  if (c.daysAway >= 2) return cold ? "You're back. Still chilly, but less with you here." : pick(["You're back! I kept the water warm.", 'There you are. I saved you a spot.'], seed);
  if (cold && c.open > 0) return pick(['Brr. Every little thing warms this spring.', `Still cold. ${things(c.open)} might help.`], seed);
  if (c.total > 0 && c.open === 0) {
    return c.time === 'night'
      ? pick(['All done. Time to float and dream.', 'Good day. My eyes are heavy… zzz'], seed)
      : pick(["All done. Let's just float for a bit.", cold ? 'All done. I think the water got a tiny bit warmer.' : 'Everything done! The water feels extra warm.'], seed);
  }
  if (c.streak >= 3 && seed % 3 === 0) return `${c.streak} days in a row. My heart is warm.`;
  if (c.time === 'night') return pick(['Getting sleepy… one more little thing?', 'Night soak time. No rush at all.'], seed);
  if (c.time === 'evening') return pick([`${c.open} left today. Slowly is fine.`, 'Evening breeze is nice. Want to finish up?'], seed);
  const morning = new Date().getHours() < 12;
  return pick([`${things(c.open)} today. No rush.`, morning ? "Morning. Water's warm, orange balanced." : "Afternoon soak. Water's just right.", "Balanced my orange all night. Didn't drop it once. (Twice.)"], seed);
}
