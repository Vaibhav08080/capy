import type { TimeOfDay } from '@/store/types';

/** Quick-start habits (onboarding + habit editor). */
export const HABIT_TEMPLATES: { name: string; emoji: string; tint: string; timeOfDay: TimeOfDay }[] = [
  { name: 'Drink water', emoji: '💧', tint: '#DDF4F2', timeOfDay: 'morning' },
  { name: 'Stretch', emoji: '🧘', tint: '#FFE3D3', timeOfDay: 'morning' },
  { name: 'Read 10 pages', emoji: '📖', tint: '#FFE0E6', timeOfDay: 'night' },
  { name: 'Walk outside', emoji: '🚶', tint: '#E4F4E5', timeOfDay: 'afternoon' },
  { name: 'Practice coding', emoji: '💻', tint: '#E8E4FA', timeOfDay: 'afternoon' },
  { name: 'Journal', emoji: '✍️', tint: '#FCECCE', timeOfDay: 'night' },
  { name: 'Sleep by 11', emoji: '😴', tint: '#E0E8F7', timeOfDay: 'night' },
  { name: 'Gym', emoji: '💪', tint: '#FFE3D3', timeOfDay: 'afternoon' },
];

export const HABIT_EMOJIS = ['🍵', '💧', '📖', '🧘', '💪', '💻', '✍️', '🚶', '🥗', '😴', '🎸', '🧹', '🌱', '💊', '🎨', '📵', '🦷', '🧠', '🍎', '🙏'];

export const HABIT_TINTS = ['#DDF4F2', '#FFE3D3', '#FFE0E6', '#E4F4E5', '#E8E4FA', '#FCECCE', '#E0E8F7'];

export const TIME_OF_DAY_SECTIONS: { key: TimeOfDay; title: string }[] = [
  { key: 'morning', title: 'Morning' },
  { key: 'afternoon', title: 'Afternoon' },
  { key: 'night', title: 'Evening' },
];
