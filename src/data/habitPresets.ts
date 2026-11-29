import type { Habit, TimeOfDay } from '@/store/types';

/** Quick-start templates shown at the top of "Plant a New Habit". */
export const HABIT_TEMPLATES: { name: string; emoji: string; timeOfDay: TimeOfDay }[] = [
  { name: 'Drink water', emoji: '💧', timeOfDay: 'morning' },
  { name: 'Read 10 pages', emoji: '📖', timeOfDay: 'night' },
  { name: 'Meditate', emoji: '🧘', timeOfDay: 'morning' },
  { name: 'Gym', emoji: '💪', timeOfDay: 'afternoon' },
  { name: 'DSA practice', emoji: '💻', timeOfDay: 'afternoon' },
  { name: 'Journal', emoji: '✍️', timeOfDay: 'night' },
  { name: 'Walk 5k steps', emoji: '🚶', timeOfDay: 'afternoon' },
];

/** Emoji the user can pick for a habit icon. */
export const HABIT_EMOJIS = ['🍵', '💧', '📖', '🧘', '💪', '💻', '✍️', '🚶', '🥗', '😴', '🎸', '🧹', '🌱', '💊', '🎨', '📵'];

/** "Sanctuary tint" colour choices for the habit icon bubble. */
export const HABIT_TINTS = [
  { name: 'Sage Mint', value: '#D9F4F2' },
  { name: 'Peach', value: '#FFE3D3' },
  { name: 'Lagoon', value: '#BDEBE8' },
  { name: 'Blossom', value: '#FFE0E6' },
  { name: 'Sand', value: '#FCECCE' },
  { name: 'Tangerine', value: '#FFD2A6' },
];

export const TIME_OF_DAY_SECTIONS: { key: TimeOfDay; title: string; icon: string }[] = [
  { key: 'morning', title: 'Morning Sanctuary', icon: '☀️' },
  { key: 'afternoon', title: 'Afternoon Flow', icon: '🌤️' },
  { key: 'night', title: 'Night Sanctuary', icon: '🌙' },
];

/** Starter habits so the app doesn't feel empty on first launch. */
export function starterHabits(today: string): Habit[] {
  const everyDay = { type: 'daily' as const, weekdays: [0, 1, 2, 3, 4, 5, 6] };
  return [
    { id: 'h-tea', name: 'Drink Warm Tea', emoji: '🍵', tint: '#D9F4F2', repeat: everyDay, timeOfDay: 'morning', createdOn: today },
    { id: 'h-stretch', name: 'Gentle Morning Stretch', emoji: '🧘', tint: '#FFE3D3', repeat: everyDay, timeOfDay: 'morning', createdOn: today },
    { id: 'h-focus', name: 'Deep Focus Session', emoji: '⏳', tint: '#FCECCE', repeat: { type: 'daily', weekdays: [0, 2, 4] }, timeOfDay: 'afternoon', createdOn: today },
    { id: 'h-read', name: 'Read 10 Pages', emoji: '📖', tint: '#FFE0E6', repeat: everyDay, timeOfDay: 'night', createdOn: today },
  ];
}
