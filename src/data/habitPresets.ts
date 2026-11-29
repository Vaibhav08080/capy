import type { TimeOfDay } from '@/store/types';

/** Quick-start habits (onboarding + habit editor). Each one has the goals it helps with. */
export type HabitTemplate = { name: string; emoji: string; tint: string; timeOfDay: TimeOfDay; goals: GoalId[] };

export type GoalId = 'fit' | 'glow' | 'money' | 'study' | 'calm' | 'social' | 'sleep';

/** Onboarding asks "what do you want more of?" — your answers pick your first habits. */
export const GOALS: { id: GoalId; label: string; emoji: string }[] = [
  { id: 'fit', label: 'Get fit', emoji: '💪' },
  { id: 'glow', label: 'Glow up', emoji: '✨' },
  { id: 'money', label: 'Make money', emoji: '💰' },
  { id: 'study', label: 'Study smarter', emoji: '📚' },
  { id: 'calm', label: 'Feel calmer', emoji: '🌿' },
  { id: 'social', label: 'Be more social', emoji: '💌' },
  { id: 'sleep', label: 'Sleep better', emoji: '🌙' },
];

export const HABIT_TEMPLATES: HabitTemplate[] = [
  { name: 'Hit the gym', emoji: '💪', tint: '#FFE3D3', timeOfDay: 'afternoon', goals: ['fit', 'glow'] },
  { name: 'Hit 10k steps', emoji: '🏃', tint: '#E4F4E5', timeOfDay: 'afternoon', goals: ['fit', 'calm'] },
  { name: 'Hit your protein target', emoji: '🥗', tint: '#FCECCE', timeOfDay: 'night', goals: ['fit'] },
  { name: 'Take creatine', emoji: '💊', tint: '#E0E8F7', timeOfDay: 'morning', goals: ['fit'] },
  { name: 'Drink water', emoji: '💧', tint: '#DDF4F2', timeOfDay: 'morning', goals: ['glow', 'fit'] },
  { name: 'Do your skincare routine', emoji: '💆', tint: '#FFE0E6', timeOfDay: 'night', goals: ['glow'] },
  { name: 'Stretch', emoji: '🧘', tint: '#FFE3D3', timeOfDay: 'morning', goals: ['glow', 'calm'] },
  { name: 'Work on your side hustle', emoji: '💻', tint: '#E8E4FA', timeOfDay: 'afternoon', goals: ['money'] },
  { name: 'Track your spending', emoji: '💰', tint: '#FCECCE', timeOfDay: 'night', goals: ['money'] },
  { name: 'Practice coding', emoji: '💻', tint: '#E8E4FA', timeOfDay: 'afternoon', goals: ['money', 'study'] },
  { name: 'Study for 30 minutes', emoji: '🧠', tint: '#E0E8F7', timeOfDay: 'afternoon', goals: ['study'] },
  { name: 'Read 10 pages', emoji: '📖', tint: '#FFE0E6', timeOfDay: 'night', goals: ['study', 'calm', 'money'] },
  { name: 'Meditate 5 minutes', emoji: '🌿', tint: '#E4F4E5', timeOfDay: 'morning', goals: ['calm'] },
  { name: 'Journal', emoji: '✍️', tint: '#FCECCE', timeOfDay: 'night', goals: ['calm'] },
  { name: 'Phone in another room', emoji: '📵', tint: '#E0E8F7', timeOfDay: 'night', goals: ['calm', 'sleep', 'study'] },
  { name: 'Walk outside', emoji: '🚶', tint: '#E4F4E5', timeOfDay: 'afternoon', goals: ['calm', 'social'] },
  { name: 'Text a friend', emoji: '💌', tint: '#FFE0E6', timeOfDay: 'afternoon', goals: ['social'] },
  { name: 'Call your family', emoji: '❤️', tint: '#FFE3D3', timeOfDay: 'night', goals: ['social'] },
  { name: 'Go somewhere new', emoji: '🗺️', tint: '#E4F4E5', timeOfDay: 'afternoon', goals: ['social', 'glow'] },
  { name: 'Sleep by 11', emoji: '😴', tint: '#E0E8F7', timeOfDay: 'night', goals: ['sleep', 'glow'] },
  { name: 'No screens in bed', emoji: '🌙', tint: '#E0E8F7', timeOfDay: 'night', goals: ['sleep'] },
];

/** Up to `max` habits that fit the chosen goals, alternating between goals so each one is represented. */
export function suggestHabits(goals: GoalId[], max = 6): string[] {
  const lists = goals.map((g) => HABIT_TEMPLATES.filter((t) => t.goals[0] === g || t.goals.includes(g)).map((t) => t.name));
  const out: string[] = [];
  for (let round = 0; out.length < max && round < 6; round++) {
    for (const list of lists) {
      const next = list.find((n) => !out.includes(n));
      if (next && out.length < max) out.push(next);
    }
  }
  return out.length ? out : ['Drink water', 'Stretch', 'Read 10 pages'];
}

export const HABIT_EMOJIS = ['🍵', '💧', '📖', '🧘', '💪', '💻', '✍️', '🚶', '🥗', '😴', '🎸', '🧹', '🌱', '💊', '🎨', '📵', '🦷', '🧠', '🍎', '🙏'];

export const HABIT_TINTS = ['#DDF4F2', '#FFE3D3', '#FFE0E6', '#E4F4E5', '#E8E4FA', '#FCECCE', '#E0E8F7'];

export const TIME_OF_DAY_SECTIONS: { key: TimeOfDay; title: string }[] = [
  { key: 'morning', title: 'Morning' },
  { key: 'afternoon', title: 'Afternoon' },
  { key: 'night', title: 'Evening' },
];
