/**
 * The island calendar — days when the world itself changes.
 *
 *   Yuzu Day   winter solstice (Dec 21–22): yuzu float in the spring. Real capybara tradition:
 *              Japanese zoos give their capybaras yuzu baths in winter.
 *   Diwali     lamps (diyas) around the island
 *   Holi       colours in the air
 *   Monsoon    rainy days in July–August
 *   New Year   fireworks
 *   Anniversary  a year since you arrived
 *
 * Festival dates that move every year come from a small table (add years as needed).
 */
import { addDays, type DayKey } from '@/lib/dates';

export type EventDecor = 'yuzu' | 'diwali' | 'holi' | 'rain' | 'newyear' | 'anniversary';

export type IslandEvent = {
  id: string; // stable per occurrence, e.g. "diwali-2027"
  decor: EventDecor;
  name: string;
  line: string; // what Mochi says that day
  postcard?: { from: string; text: string; gift?: string };
};

// moving festivals (main day). Holi = the day of colours (Dhulandi).
const DIWALI: Record<number, string> = { 2026: '11-08', 2027: '10-29', 2028: '10-17', 2029: '11-05', 2030: '10-26' };
const HOLI: Record<number, string> = { 2027: '03-22', 2028: '03-11', 2029: '03-01', 2030: '03-20' };

/** A tiny seeded random from a date, so a "rainy day" stays rainy all day. */
function dayRand(day: DayKey) {
  // small integer hash (mulberry32 step) — neighbouring days get unrelated values
  let t = (Number(day.replace(/-/g, '')) + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function near(day: DayKey, year: number, md: string | undefined, before = 0, after = 0) {
  if (!md) return false;
  const main = `${year}-${md}`;
  return day >= addDays(main, -before) && day <= addDays(main, after);
}

export function islandEvent(day: DayKey, firstDay?: DayKey | null): IslandEvent | null {
  const year = Number(day.slice(0, 4));
  const md = day.slice(5);

  if (md === '12-21' || md === '12-22') {
    return {
      id: `yuzu-${year}`,
      decor: 'yuzu',
      name: 'Yuzu Day',
      line: 'It\'s Yuzu Day! The longest night of the year. Yuzu in the bath so winter can\'t catch us. Pip is thrilled. Pip has cousins now.',
      postcard: {
        from: 'Mochi',
        text: 'Dear you,\nToday is the longest night of the year. In Japan, capybaras get yuzu in their hot springs so winter can\'t catch them.\nI have one yuzu. He\'s on my head. But today the sea brought more.\nCome soak.\n— Mochi (and Pip, and Pip\'s cousins)',
      },
    };
  }
  if (md === '12-31' || md === '01-01') {
    const y = md === '12-31' ? year + 1 : year;
    return {
      id: `newyear-${y}`,
      decor: 'newyear',
      name: 'New Year',
      line: md === '12-31' ? 'Last night of the year. Tonight there are fireworks. Well. Oranges, thrown very high.' : 'Happy new year! Same spring. Same Pip. New small things.',
      postcard: { from: 'Mochi', text: `Dear you,\nA whole new year. I don\'t have big plans. I have small ones. Small ones work.\nSee you in the spring. The actual spring. The hot one.\n— Mochi` },
    };
  }
  if (near(day, year, DIWALI[year], 1, 1)) {
    return {
      id: `diwali-${year}`,
      decor: 'diwali',
      name: 'Diwali',
      line: 'Happy Diwali! I put little lamps all around the island. Light wins. It always does, eventually.',
      postcard: { from: 'Auntie Yuzu', text: 'Happy Diwali, dear!\nMochi lit every lamp himself. He burnt one whisker. He says it was worth it.\nI made sweets. Too many. Come help.\n— Auntie Yuzu' },
    };
  }
  if (near(day, year, HOLI[year], 1, 0)) {
    return {
      id: `holi-${year}`,
      decor: 'holi',
      name: 'Holi',
      line: 'Holi hai! Someone threw pink at me. I\'m a pink capybara now. I\'ve never been happier.',
      postcard: { from: 'Hana', text: 'Happy Holi!\nI saved my brightest petals all year for today. Mochi is now three colours. He keeps checking his reflection.\n— Hana' },
    };
  }
  const month = Number(day.slice(5, 7));
  if ((month === 7 || month === 8) && dayRand(day) < 0.4) {
    return { id: `rain-${day}`, decor: 'rain', name: 'Monsoon', line: 'Rain on a hot spring is the best feeling in the world. I checked. Several times.' };
  }
  if (firstDay && firstDay.slice(5) === md && firstDay.slice(0, 4) !== String(year)) {
    const years = year - Number(firstDay.slice(0, 4));
    return {
      id: `anniversary-${year}`,
      decor: 'anniversary',
      name: 'Island anniversary',
      line: `${years === 1 ? 'One year' : `${years} years`} ago today, you found a cold little sandbar. Look at it now.`,
      postcard: {
        from: 'Mochi',
        text: `Dear you,\n${years === 1 ? 'A year' : `${years} years`} ago you found me sitting in a cold puddle with an orange on my head.\nYou stayed. That's the whole story, really.\nThank you.\n— Mochi`,
        gift: 'crown',
      },
    };
  }
  return null;
}
