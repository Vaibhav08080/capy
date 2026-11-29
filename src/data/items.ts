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

export function getItem(id: string): ShopItem | undefined {
  return SHOP_ITEMS.find((i) => i.id === id);
}
