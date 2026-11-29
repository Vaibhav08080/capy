import { images } from './images';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export type Friend = {
  id: string;
  name: string;
  title: string; // little badge text
  rarity: Rarity;
  image: number; // result of require()
  description: string;
};

/**
 * Capybara friends that can visit the island.
 * One may be attracted after each completed focus session (see FRIEND_DROP_CHANCE).
 */
export const FRIENDS: Friend[] = [
  {
    id: 'gym',
    name: 'Gym Capy',
    title: 'Daily Stretch Buddy',
    rarity: 'common',
    image: images.friends.gym,
    description: 'Never skips leg day. Cheers loudly when you finish a workout habit.',
  },
  {
    id: 'scholar',
    name: 'Scholar Capy',
    title: 'Morning Focus',
    rarity: 'common',
    image: images.capyStudy,
    description: 'Wears tiny glasses and reads beside you during study sessions.',
  },
  {
    id: 'sleepy',
    name: 'Sleepy Capy',
    title: 'Dusk Visitor',
    rarity: 'rare',
    image: images.friends.sleepy,
    description: 'Visits your island at dusk and naps under the starry sky.',
  },
  {
    id: 'chef',
    name: 'Chef Capy',
    title: 'Yuzu Soup Master',
    rarity: 'rare',
    image: images.friends.chef,
    description: 'Cooks warm yuzu soup for everyone after a long day.',
  },
  {
    id: 'party',
    name: 'Party Capy',
    title: 'Confetti Thrower',
    rarity: 'rare',
    image: images.capyHappy,
    description: 'Shows up every time you hit a new streak record.',
  },
  {
    id: 'ninja',
    name: 'Ninja Capy',
    title: '45m Focus Ninja',
    rarity: 'epic',
    image: images.friends.ninja,
    description: 'Silent, disciplined, and never checks their phone.',
  },
  {
    id: 'hermit',
    name: 'Onsen Hermit',
    title: 'Master of Zen',
    rarity: 'epic',
    image: images.capyOnsen,
    description: 'Has been soaking in the hot spring for 300 years. Very calm.',
  },
  {
    id: 'astronaut',
    name: 'Astronaut Capy',
    title: 'Starry Horizon',
    rarity: 'legendary',
    image: images.friends.astronaut,
    description: 'Floated down from space after seeing your island glow.',
  },
];

/** Higher weight = more likely to drop. */
const RARITY_WEIGHT: Record<Rarity, number> = { common: 50, rare: 30, epic: 15, legendary: 5 };

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Common',
  rare: '★ Rare',
  epic: '★★ Epic',
  legendary: '★★★ Legend',
};

export function getFriend(id: string): Friend | undefined {
  return FRIENDS.find((f) => f.id === id);
}

/** Pick a random friend the user doesn't have yet, weighted by rarity. */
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
