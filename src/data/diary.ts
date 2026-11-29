/**
 * "While you were away" — little things Mochi did when the app was closed.
 * Shown on the first open of a day. Picked with a seed from the date, so the same day
 * always tells the same story (it really happened).
 */
import type { DayKey } from '@/lib/dates';

export type DiaryCtx = { stage: number; friendNames: string[]; daysAway: number; hasItems: boolean };
type Entry = { when: string; text: string; if?: (c: DiaryCtx) => boolean };

const ENTRIES: Entry[] = [
  { when: 'Night', text: 'Counted stars again. Got to 5 this time. New record.' },
  { when: 'Morning', text: 'A crab walked past. We nodded. Respect.' },
  { when: 'Afternoon', text: 'Balanced Pip for an hour. Then a gull looked at him. I hid Pip.' },
  { when: 'Night', text: 'Fell asleep floating. Woke up on the other side of the spring.' },
  { when: 'Morning', text: 'Tested the water with one toe. Then the other toe. Then all of me.' },
  { when: 'Afternoon', text: 'Found a leaf shaped like a boat. It sank. Very sad. Very brief.' },
  { when: 'Evening', text: 'Watched the sun go orange. Pip and the sun had a moment.' },
  { when: 'Morning', text: 'A tiny fish nibbled my toe. I let it. We\'re friends now.' },
  { when: 'Afternoon', text: 'Practised holding my breath. 4 minutes. Then I got bored.' },
  { when: 'Night', text: 'Heard a whale far away. Or my stomach. Unclear.' },
  { when: 'Morning', text: 'Rain for ten minutes. Hot spring + rain = best feeling. I checked.' },
  { when: 'Evening', text: 'Chewed one grass stalk for the entire evening. Very calming.' },
  { when: 'Afternoon', text: 'A cloud looked exactly like Pip. I waved. It didn\'t wave back.' },
  { when: 'Night', text: 'The spring made a bubble sound. I made one back. We talked.' },
  { when: 'Afternoon', text: 'Rearranged three pebbles. Then put them back. Good day\'s work.', if: (c) => c.stage >= 1 },
  { when: 'Morning', text: 'Leaned on the palm tree. It leaned back a little. Probably the wind.', if: (c) => c.stage >= 2 },
  { when: 'Evening', text: 'Sat at the end of the dock. Feet in the sea. Looked at the horizon.', if: (c) => c.stage >= 3 },
  { when: 'Night', text: 'The lanterns flickered. I said goodnight to each one.', if: (c) => c.stage >= 5 },
  { when: 'Afternoon', text: 'Dusted the decorations. With my face. It\'s the only duster I have.', if: (c) => c.hasItems },
  { when: 'Evening', text: '{friend} and I sat by the spring. Nobody talked. It was great.', if: (c) => c.friendNames.length > 0 },
  { when: 'Morning', text: '{friend} stole my spot in the spring. I let them. Mostly.', if: (c) => c.friendNames.length > 0 },
  { when: 'Night', text: 'Nemu and I counted stars. Both asleep at 4.', if: (c) => c.friendNames.includes('Nemu') },
  { when: 'Afternoon', text: 'Auntie Yuzu made soup. Too yuzu. I had seconds.', if: (c) => c.friendNames.includes('Auntie Yuzu') },
  { when: 'Morning', text: 'Tanku did his one push-up. We all clapped.', if: (c) => c.friendNames.includes('Tanku') },
  { when: 'Evening', text: 'Kage hid behind the palm. The palm is very thin. We all saw him.', if: (c) => c.friendNames.includes('Kage') },
];

const LONG_AWAY = [
  'You were gone a few days. I practised floating on my back. I\'m very good now.',
  'It got a bit chilly while you were away. Pip wore a leaf. It helped.',
  'I kept your spot warm the whole time. Nobody sat in it. (Someone tried.)',
];

/** A tiny seeded random so a date always gives the same picks. */
function seeded(seed: number) {
  let x = seed % 2147483647 || 1;
  return () => (x = (x * 48271) % 2147483647) / 2147483647;
}

export function diaryFor(day: DayKey, c: DiaryCtx): { when: string; text: string }[] {
  const seed = Number(day.replace(/-/g, ''));
  const rnd = seeded(seed);
  const pool = ENTRIES.filter((e) => !e.if || e.if(c));
  const count = Math.min(3, Math.max(1, c.daysAway));
  const out: { when: string; text: string }[] = [];
  const used = new Set<number>();
  if (c.daysAway >= 3) out.push({ when: `${c.daysAway} days`, text: LONG_AWAY[seed % LONG_AWAY.length] });
  while (out.length < count && used.size < pool.length) {
    const i = Math.floor(rnd() * pool.length);
    if (used.has(i)) continue;
    used.add(i);
    const friend = c.friendNames[Math.floor(rnd() * Math.max(1, c.friendNames.length))] ?? 'A gull';
    out.push({ when: pool[i].when, text: pool[i].text.replace('{friend}', friend) });
  }
  const order = ['Morning', 'Afternoon', 'Evening', 'Night'];
  return out.sort((a, b) => order.indexOf(a.when) - order.indexOf(b.when));
}
