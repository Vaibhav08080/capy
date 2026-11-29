/**
 * Island decorations sold in the shop.
 *
 * v1 draws items as emoji so we can ship without custom art.
 * Later: add an `image` field with a transparent PNG and render that instead.
 */
export type ItemCategory = 'trees' | 'furniture' | 'hotsprings' | 'lights' | 'water' | 'companions';

export type ShopItem = {
  id: string;
  name: string;
  description: string;
  emoji: string;
  category: ItemCategory;
  price: number; // in oranges
  minLevel: number;
  popularity: number; // used for "Sort: Popular"
};

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  trees: 'Trees 🌴',
  furniture: 'Furniture 🪑',
  hotsprings: 'Hot Springs ♨️',
  lights: 'Lights 🏮',
  water: 'Water 🌊',
  companions: 'Companions 🐸',
};

export const SHOP_ITEMS: ShopItem[] = [
  { id: 'palm', name: 'Palm Tree', description: 'Swaying tropical shade', emoji: '🌴', category: 'trees', price: 40, minLevel: 1, popularity: 98 },
  { id: 'lantern', name: 'Glowing Lantern', description: 'Soft warm stone light', emoji: '🏮', category: 'lights', price: 45, minLevel: 1, popularity: 95 },
  { id: 'flowers', name: 'Flower Bed', description: 'Tiny pink blossoms', emoji: '🌺', category: 'trees', price: 30, minLevel: 1, popularity: 90 },
  { id: 'sakura', name: 'Sakura Bonsai', description: 'Gentle blooming petals', emoji: '🌸', category: 'trees', price: 80, minLevel: 2, popularity: 93 },
  { id: 'tub', name: 'Cedar Steam Tub', description: 'Bubbling yuzu onsen', emoji: '♨️', category: 'hotsprings', price: 160, minLevel: 3, popularity: 88 },
  { id: 'bamboo', name: 'Bamboo Spout', description: 'Calming clack rhythm', emoji: '🎋', category: 'water', price: 110, minLevel: 2, popularity: 80 },
  { id: 'ducky', name: 'Ducky Ring', description: 'Inflatable buddy float', emoji: '🦆', category: 'furniture', price: 65, minLevel: 1, popularity: 85 },
  { id: 'tent', name: 'Cozy Tent', description: 'For starry sleepovers', emoji: '⛺', category: 'furniture', price: 120, minLevel: 3, popularity: 76 },
  { id: 'campfire', name: 'Campfire', description: 'Crackling evening warmth', emoji: '🔥', category: 'lights', price: 90, minLevel: 2, popularity: 82 },
  { id: 'boat', name: 'Little Boat', description: 'Bobbing by the dock', emoji: '🛶', category: 'water', price: 140, minLevel: 4, popularity: 70 },
  { id: 'cactus', name: 'Desert Cactus', description: 'Prickly but friendly', emoji: '🌵', category: 'trees', price: 35, minLevel: 1, popularity: 60 },
  { id: 'mushroom', name: 'Forest Mushroom', description: 'Cute spotted cap', emoji: '🍄', category: 'trees', price: 25, minLevel: 1, popularity: 72 },
  { id: 'zen', name: 'Zen Moss Garden', description: 'Raked sand and stones', emoji: '🪨', category: 'furniture', price: 130, minLevel: 5, popularity: 74 },
  { id: 'teapot', name: 'Tea Set', description: 'Warm matcha for two', emoji: '🍵', category: 'furniture', price: 55, minLevel: 2, popularity: 78 },
  { id: 'frog', name: 'Sleepy Frog', description: 'Naps on floating lotus', emoji: '🐸', category: 'companions', price: 140, minLevel: 3, popularity: 89 },
  { id: 'turtle', name: 'Beach Turtle', description: 'Slow and steady wins', emoji: '🐢', category: 'companions', price: 180, minLevel: 5, popularity: 84 },
  { id: 'torii', name: 'Festival Torii', description: 'Crimson sanctuary gate', emoji: '⛩️', category: 'lights', price: 240, minLevel: 8, popularity: 77 },
  { id: 'fountain', name: 'Stone Fountain', description: 'Trickling spring water', emoji: '⛲', category: 'water', price: 200, minLevel: 6, popularity: 69 },
];

export function getItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}
