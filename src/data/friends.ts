/**
 * Capybara friends. They're drawn with the same <Mochi> art + an accessory and
 * fur colour, then wander around the island once found.
 */
import { FURS, type Accessory, type FurColors } from '@/components/mochi/MochiArt';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export type Friend = {
  id: string;
  name: string; // a real name, not a job title
  epithet: string; // "the one doing push-ups"
  rarity: Rarity; // only affects how often they show up; never shown as a label
  accessory: Accessory;
  colors: FurColors;
  bio: string; // one short line about them
  arrival: string; // what they say when they first arrive
  lines: string[]; // tapping them cycles through these
};

export const FRIENDS: Friend[] = [
  {
    id: 'gym', name: 'Tanku', epithet: 'the one doing push-ups', rarity: 'common', accessory: 'headband', colors: FURS.cocoa,
    bio: 'Has done exactly one push-up a day for 400 days.',
    arrival: 'I saw your steam from three islands away! I swam here! It took one push-up!',
    lines: ['Push-up count today: one. Tomorrow: also one. Consistency!', 'Mochi, give me four push-ups! …Okay, we\'ll work up to one.', 'Small reps. Every day. That\'s the whole secret.'],
  },
  {
    id: 'scholar', name: 'Professor Nib', epithet: 'the reader', rarity: 'common', accessory: 'glasses', colors: FURS.honey,
    bio: 'Reading the same book. Never past page twelve.',
    arrival: 'Fascinating. A spring warmed entirely by small habits. I must take notes. After a nap.',
    lines: ['Did you know capybaras can… zzz… what was I saying?', 'Page twelve. Still page twelve. It\'s a very good page.', 'My research says small things add up. Also, soup.'],
  },
  {
    id: 'sleepy', name: 'Nemu', epithet: 'the night one', rarity: 'rare', accessory: 'nightcap', colors: FURS.mochi,
    bio: 'Only really awake at night. Counts stars with Mochi.',
    arrival: '…is this the warm place? Good. *falls asleep on the dock*',
    lines: ['Mochi and I counted stars. We got to four. New record. Tied.', 'Zzz… five more minutes… zzz', 'Night is the best soak. Don\'t tell the day.'],
  },
  {
    id: 'chef', name: 'Auntie Yuzu', epithet: 'the soup one', rarity: 'rare', accessory: 'chef', colors: FURS.honey,
    bio: 'Makes yuzu soup for everyone, whether they want it or not.',
    arrival: 'Who\'s hungry? Don\'t answer. I made soup.',
    lines: ['Mochi says he doesn\'t want soup. Mochi is lying. Look at his face.', 'You did a small thing today? That deserves soup.', 'Just a little soup. A little. (It is not a little.)'],
  },
  {
    id: 'party', name: 'Hana', epithet: 'the petal giver', rarity: 'rare', accessory: 'flower', colors: FURS.peach,
    bio: 'Leaves petals on whoever looks tired.',
    arrival: 'You looked tired from far away. These are for you.',
    lines: ['I left a petal on your list. Just because.', 'Mochi pretends he\'s never lonely. I leave him extra petals.', 'Rest days are flowers too.'],
  },
  {
    id: 'ninja', name: 'Kage', epithet: 'the silent one', rarity: 'epic', accessory: 'ninja', colors: FURS.ash,
    bio: 'Never speaks. Mochi translates. Badly.',
    arrival: '… (Mochi: "He says hello. Or that the boat is on fire. Hello, I think.")',
    lines: ['… (Mochi: "That means good focus.")', '*dramatic pose* (Mochi: "He\'s proud of you. Probably.")', '… (Mochi: "He hid behind the palm again. It\'s very thin.")'],
  },
  {
    id: 'hermit', name: 'Mitten', epithet: 'the scarf one', rarity: 'epic', accessory: 'scarf', colors: FURS.cocoa,
    bio: 'Wears a scarf in the hot spring. Is always a little cold.',
    arrival: 'Is it warm here? People said it\'s warm here. I brought a scarf just in case.',
    lines: ['The scarf stays on. Yes, in the spring. We\'ve talked about this.', 'Thank you for keeping it warm. Some of us really need it.', 'Is it getting colder? No? Okay. Just checking.'],
  },
  {
    id: 'astronaut', name: 'Cosmo', epithet: 'from very far up', rarity: 'legendary', accessory: 'helmet', colors: FURS.peach,
    bio: 'Saw a little warm dot from orbit and came down.',
    arrival: 'I saw a little warm dot from orbit. It got brighter every day. So I came down.',
    lines: ['From up there, your island looks like a tiny orange.', 'Every time you finish something, the warm dot blinks. I used to wave at it.', 'I\'ve seen a lot of planets. This is my favourite dot.'],
  },
];

const RARITY_WEIGHT: Record<Rarity, number> = { common: 50, rare: 30, epic: 15, legendary: 5 };

/** Only rare visitors get a soft line on the reveal (no gacha labels). */
export const RARITY_NOTE: Partial<Record<Rarity, string>> = {
  epic: 'Rarely seen around here.',
  legendary: 'Almost nobody has met this one.',
};

export function getFriend(id: string): Friend | undefined {
  return FRIENDS.find((f) => f.id === id);
}

/** Random friend the user doesn't have yet, weighted by rarity. */
export function rollNewFriend(ownedIds: string[]): Friend | null {
  const pool = FRIENDS.filter((f) => !ownedIds.includes(f.id));
  if (pool.length === 0) return null;
  const total = pool.reduce((sum, f) => sum + RARITY_WEIGHT[f.rarity], 0);
  let roll = Math.random() * total;
  for (const friend of pool) {
    roll -= RARITY_WEIGHT[friend.rarity];
    if (roll <= 0) return friend;
  }
  return pool[pool.length - 1];
}
