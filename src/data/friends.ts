/**
 * Capybara friends. They're drawn with the same <Mochi> art + an accessory and
 * fur colour, then wander around the island once found.
 */
import { FURS, type Accessory, type FurColors } from '@/components/mochi/MochiArt';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary';

export type Friend = {
  id: string;
  name: string;
  rarity: Rarity;
  accessory: Accessory;
  colors: FurColors;
  bio: string; // one short, authored line
};

export const FRIENDS: Friend[] = [
  { id: 'gym', name: 'Gym Capy', rarity: 'common', accessory: 'headband', colors: FURS.cocoa, bio: 'Does one push-up a day. Very proud of it.' },
  { id: 'scholar', name: 'Scholar Capy', rarity: 'common', accessory: 'glasses', colors: FURS.honey, bio: 'Reads beside you. Mostly naps beside you.' },
  { id: 'sleepy', name: 'Sleepy Capy', rarity: 'rare', accessory: 'nightcap', colors: FURS.mochi, bio: 'Arrives at dusk. Leaves when the snacks run out.' },
  { id: 'chef', name: 'Chef Capy', rarity: 'rare', accessory: 'chef', colors: FURS.honey, bio: 'Makes yuzu soup for everyone, whether they want it or not.' },
  { id: 'party', name: 'Blossom Capy', rarity: 'rare', accessory: 'flower', colors: FURS.peach, bio: 'Collects petals. Gives them to whoever looks tired.' },
  { id: 'ninja', name: 'Ninja Capy', rarity: 'epic', accessory: 'ninja', colors: FURS.ash, bio: 'Silent. Focused. Never checks their phone.' },
  { id: 'hermit', name: 'Cozy Capy', rarity: 'epic', accessory: 'scarf', colors: FURS.cocoa, bio: 'Wears a scarf in the hot spring. Nobody asks why.' },
  { id: 'astronaut', name: 'Astronaut Capy', rarity: 'legendary', accessory: 'helmet', colors: FURS.peach, bio: 'Floated down after seeing your island glow from space.' },
];

const RARITY_WEIGHT: Record<Rarity, number> = { common: 50, rare: 30, epic: 15, legendary: 5 };

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
};

export const RARITY_COLOR: Record<Rarity, string> = {
  common: '#8C8279',
  rare: '#3F86C9',
  epic: '#8A5BC9',
  legendary: '#C98A10',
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
