/**
 * Island decorations. Each id has a matching drawing in components/island/ItemArt.tsx.
 * Prices climb so there's always something to save for; a few "landmarks" are big goals.
 */
export type ItemCategory = 'nature' | 'cozy' | 'critters' | 'landmarks';

export type ShopItem = {
  id: string;
  name: string;
  category: ItemCategory;
  price: number; // oranges
  minLevel: number;
};

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  nature: 'Nature',
  cozy: 'Cozy',
  critters: 'Critters',
  landmarks: 'Landmarks',
};

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'flowers', name: 'Flower bed', category: 'nature', price: 30, minLevel: 1 },
  { id: 'mushroom', name: 'Mushroom', category: 'nature', price: 25, minLevel: 1 },
  { id: 'palm', name: 'Palm tree', category: 'nature', price: 45, minLevel: 1 },
  { id: 'bamboo', name: 'Bamboo', category: 'nature', price: 70, minLevel: 2 },
  { id: 'sakura', name: 'Sakura tree', category: 'nature', price: 110, minLevel: 3 },
  { id: 'lantern', name: 'Stone lantern', category: 'cozy', price: 50, minLevel: 1 },
  { id: 'teaset', name: 'Tea set', category: 'cozy', price: 60, minLevel: 2 },
  { id: 'campfire', name: 'Campfire', category: 'cozy', price: 90, minLevel: 2 },
  { id: 'hammock', name: 'Hammock', category: 'cozy', price: 160, minLevel: 3 },
  { id: 'tent', name: 'Tent', category: 'cozy', price: 180, minLevel: 4 },
  { id: 'ducky', name: 'Rubber duck', category: 'critters', price: 40, minLevel: 1 },
  { id: 'frog', name: 'Sleepy frog', category: 'critters', price: 120, minLevel: 3 },
  { id: 'turtle', name: 'Beach turtle', category: 'critters', price: 200, minLevel: 5 },
  { id: 'torii', name: 'Torii gate', category: 'landmarks', price: 400, minLevel: 6 },
  { id: 'hut', name: 'Beach hut', category: 'landmarks', price: 650, minLevel: 8 },
];

/**
 * Found objects: never sold. Mochi finds them on the beach and sends them in a postcard.
 * They live in your bag like any decoration.
 */
export type FoundItem = { id: string; name: string; note: string };
export const FOUND_ITEMS: FoundItem[] = [
  { id: 'flatrock', name: 'Very flat rock', note: 'Mochi tried to skip it. It did not skip. He gave it to you instead.' },
  { id: 'shell', name: 'Ear-shaped shell', note: 'Mochi told it a secret. It kept it.' },
  { id: 'seaglass', name: 'Green sea glass', note: 'The sea made it smooth. It took a very long time. Like habits.' },
  { id: 'sock', name: 'One sock', note: 'Somewhere out there, someone has the other one.' },
  { id: 'crown', name: 'Grass crown', note: 'Made by Mochi, for showing up 30 times. Slightly chewed.' },
  { id: 'bottle', name: 'Message bottle', note: 'The note inside just says "hi". Perfect.' },
];

export function getItem(id: string): ShopItem | undefined {
  const shop = SHOP_ITEMS.find((i) => i.id === id);
  if (shop) return shop;
  const found = FOUND_ITEMS.find((i) => i.id === id);
  // found objects behave like free decorations that can't be bought
  return found ? { id: found.id, name: found.name, category: 'nature', price: 0, minLevel: 1 } : undefined;
}

export function getFound(id: string) {
  return FOUND_ITEMS.find((i) => i.id === id);
}
