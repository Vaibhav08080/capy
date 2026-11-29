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
  /** Colour variants (keys of VARIANT_COLORS). Bought as "id@variant". */
  variants?: string[];
  /** Order added to the shop; higher = newer (for "Newest" sorting). */
  added?: number;
  note?: string;
};

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  nature: 'Nature',
  cozy: 'Cozy',
  critters: 'Critters',
  landmarks: 'Landmarks',
};

export const SHOP_ITEMS: ShopItem[] = [
  // nature
  { id: 'wildflowers', name: 'Wildflowers', category: 'nature', price: 5, minLevel: 1, added: 2, variants: ['pink', 'purple', 'yellow', 'blue'] },
  { id: 'tallgrass', name: 'Tall grass', category: 'nature', price: 5, minLevel: 1, added: 2 },
  { id: 'bush', name: 'Berry bush', category: 'nature', price: 15, minLevel: 1, added: 2 },
  { id: 'mushroom', name: 'Mushroom', category: 'nature', price: 25, minLevel: 1 },
  { id: 'sunflower', name: 'Sunflower', category: 'nature', price: 25, minLevel: 1, added: 2, variants: ['yellow', 'orange', 'red'] },
  { id: 'flowers', name: 'Flower bed', category: 'nature', price: 30, minLevel: 1 },
  { id: 'cactus', name: 'Cactus', category: 'nature', price: 35, minLevel: 2, added: 2, variants: ['pink', 'yellow', 'red'] },
  { id: 'pumpkin', name: 'Pumpkin patch', category: 'nature', price: 40, minLevel: 2, added: 2, variants: ['orange', 'green', 'white'] },
  { id: 'palm', name: 'Palm tree', category: 'nature', price: 45, minLevel: 1 },
  { id: 'bamboo', name: 'Bamboo', category: 'nature', price: 70, minLevel: 2 },
  { id: 'sakura', name: 'Cherry blossom', category: 'nature', price: 75, minLevel: 2, variants: ['pink', 'white', 'purple'] },
  { id: 'rockarch', name: 'Rock arch', category: 'nature', price: 150, minLevel: 3, added: 2 },
  // cozy
  { id: 'shovel', name: 'Beach shovel', category: 'cozy', price: 15, minLevel: 1, added: 2, variants: ['red', 'blue', 'yellow'] },
  { id: 'rubberring', name: 'Rubber ring', category: 'cozy', price: 20, minLevel: 1, added: 2, variants: ['yellow', 'pink', 'blue', 'green'] },
  { id: 'signpost', name: 'Signpost', category: 'cozy', price: 25, minLevel: 1, added: 2 },
  { id: 'picnic', name: 'Picnic blanket', category: 'cozy', price: 30, minLevel: 1, added: 2, variants: ['red', 'blue', 'green'] },
  { id: 'fishtrap', name: 'Fish trap', category: 'cozy', price: 35, minLevel: 2, added: 2 },
  { id: 'watertrough', name: 'Water trough', category: 'cozy', price: 40, minLevel: 2, added: 2 },
  { id: 'lifebuoy', name: 'Life buoy', category: 'cozy', price: 45, minLevel: 2, added: 2, variants: ['red', 'orange'] },
  { id: 'lantern', name: 'Stone lantern', category: 'cozy', price: 50, minLevel: 1 },
  { id: 'sandcastle', name: 'Sandcastle', category: 'cozy', price: 50, minLevel: 2, added: 2, variants: ['red', 'blue', 'yellow'] },
  { id: 'bench', name: 'Bench', category: 'cozy', price: 55, minLevel: 2, added: 2, variants: ['brown', 'blue', 'green'] },
  { id: 'teaset', name: 'Tea set', category: 'cozy', price: 60, minLevel: 2 },
  { id: 'cooler', name: 'Cooler', category: 'cozy', price: 60, minLevel: 2, added: 2, variants: ['blue', 'red', 'purple'] },
  { id: 'umbrella', name: 'Beach umbrella', category: 'cozy', price: 70, minLevel: 2, added: 2, variants: ['red', 'blue', 'yellow', 'teal'] },
  { id: 'sunlounger', name: 'Sunlounger', category: 'cozy', price: 80, minLevel: 3, added: 2, variants: ['blue', 'pink', 'green', 'yellow'] },
  { id: 'campfire', name: 'Campfire', category: 'cozy', price: 90, minLevel: 2 },
  { id: 'scarecrow', name: 'Scarecrow', category: 'cozy', price: 90, minLevel: 3, added: 2 },
  { id: 'windbreak', name: 'Windbreak', category: 'cozy', price: 100, minLevel: 3, added: 2, variants: ['blue', 'red', 'green'] },
  { id: 'hammock', name: 'Hammock', category: 'cozy', price: 160, minLevel: 3 },
  { id: 'tent', name: 'Tent', category: 'cozy', price: 180, minLevel: 4 },
  { id: 'chickencoop', name: 'Chicken coop', category: 'cozy', price: 220, minLevel: 4, added: 2, variants: ['red', 'blue'] },
  { id: 'wishingwell', name: 'Wishing well', category: 'cozy', price: 250, minLevel: 4, added: 2 },
  // critters
  { id: 'snail', name: 'Slow snail', category: 'critters', price: 20, minLevel: 1, added: 2 },
  { id: 'chick', name: 'Little chick', category: 'critters', price: 30, minLevel: 1, added: 2, variants: ['yellow', 'white', 'brown'] },
  { id: 'ducky', name: 'Rubber duck', category: 'critters', price: 40, minLevel: 1, variants: ['yellow', 'pink', 'blue', 'green', 'black', 'gold'] },
  { id: 'crab', name: 'Beach crab', category: 'critters', price: 50, minLevel: 2, added: 2, variants: ['red', 'orange', 'blue'] },
  { id: 'seagull', name: 'Seagull', category: 'critters', price: 60, minLevel: 2, added: 2 },
  { id: 'frog', name: 'Sleepy frog', category: 'critters', price: 120, minLevel: 3 },
  { id: 'flamingo', name: 'Flamingo', category: 'critters', price: 140, minLevel: 4, added: 2, variants: ['pink', 'white'] },
  { id: 'turtle', name: 'Beach turtle', category: 'critters', price: 200, minLevel: 5 },
  // landmarks (big goals)
  { id: 'torii', name: 'Torii gate', category: 'landmarks', price: 400, minLevel: 6 },
  { id: 'windmill', name: 'Windmill', category: 'landmarks', price: 500, minLevel: 6, added: 2 },
  { id: 'hut', name: 'Beach hut', category: 'landmarks', price: 650, minLevel: 8 },
  { id: 'lighthouse', name: 'Lighthouse', category: 'landmarks', price: 800, minLevel: 7, added: 2, variants: ['red', 'blue'] },
  { id: 'balloon', name: 'Hot air balloon', category: 'landmarks', price: 1000, minLevel: 9, added: 2, variants: ['red', 'blue', 'purple'] },
  { id: 'capystatue', name: 'Capy marble statue', category: 'landmarks', price: 1500, minLevel: 10, added: 2, variants: ['white', 'gold'], note: 'A statue of the most relaxed creature alive. Took the sculptor 4 naps.' },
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

/** "ducky@pink" → the duck, named "Rubber duck (pink)". */
export function getItem(id: string): ShopItem | undefined {
  const [base, variant] = id.split('@');
  const shop = SHOP_ITEMS.find((i) => i.id === base);
  if (shop) return variant ? { ...shop, id, name: `${shop.name} (${variant})` } : shop;
  const found = FOUND_ITEMS.find((i) => i.id === id);
  // found objects behave like free decorations that can't be bought
  return found ? { id: found.id, name: found.name, category: 'nature', price: 0, minLevel: 1 } : undefined;
}

export function getFound(id: string) {
  return FOUND_ITEMS.find((i) => i.id === id);
}
