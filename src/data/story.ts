/**
 * The story: Mochi starts alone on a tiny sandbar with a cold spring.
 * Each chapter is unlocked by something real you do, and makes the island grow.
 *
 *   stage = number of chapters completed (0..6) → IslandScene draws that stage
 */
import type { Mood } from '@/components/mochi/Mochi';

export type StoryProgress = {
  totalChecks: number;
  focusDone: number;
  itemsOwned: number;
  friends: number;
  level: number;
};

export type Beat = { text: string; mood: Mood; scene: 'before' | 'after' };

export type Chapter = {
  n: number;
  title: string;
  goal: string; // shown on the island chip
  unlocked: (p: StoryProgress) => boolean;
  progress: (p: StoryProgress) => [number, number];
  reveal: string; // what appeared on the island
  reward: number; // oranges
  beats: Beat[];
};

export const CHAPTERS: Chapter[] = [
  {
    n: 1,
    title: 'The spring wakes up',
    goal: 'Check off 3 habits',
    unlocked: (p) => p.totalChecks >= 3,
    progress: (p) => [Math.min(3, p.totalChecks), 3],
    reveal: 'The spring is warm again, and grass is growing.',
    reward: 20,
    beats: [
      { scene: 'before', mood: 'sad', text: 'When I washed up here, the spring was cold and grey. I sat in it anyway. Brr.' },
      { scene: 'before', mood: 'curious', text: 'But every time you did a little thing for yourself… the water got a tiny bit warmer.' },
      { scene: 'after', mood: 'cozy', text: "Look! Steam! It's warm! And is that… grass? We did that. Together." },
    ],
  },
  {
    n: 2,
    title: 'Shade for two',
    goal: 'Finish a 10-minute focus',
    unlocked: (p) => p.focusDone >= 1,
    progress: (p) => [Math.min(1, p.focusDone), 1],
    reveal: 'Two palm trees sprouted from the quiet.',
    reward: 25,
    beats: [
      { scene: 'before', mood: 'thinking', text: 'While you were focusing, I stayed very, very still. Like a rock. A warm rock.' },
      { scene: 'before', mood: 'curious', text: 'Something about all that quiet made the seeds in the sand wake up.' },
      { scene: 'after', mood: 'happy', text: 'Palm trees! Now we have shade. And something to lean on. I love them already.' },
    ],
  },
  {
    n: 3,
    title: 'Making it home',
    goal: 'Get your first decoration',
    unlocked: (p) => p.itemsOwned >= 1,
    progress: (p) => [Math.min(1, p.itemsOwned), 1],
    reveal: 'The island grew, and a little dock reached into the sea.',
    reward: 30,
    beats: [
      { scene: 'before', mood: 'curious', text: 'You bought something for the island. For ME? For us? I might cry. Happy tears.' },
      { scene: 'before', mood: 'thinking', text: 'An island with things on it is a home. And a home needs a way for friends to arrive…' },
      { scene: 'after', mood: 'proud', text: 'A dock! The island got bigger too. Now we just need someone to visit…' },
    ],
  },
  {
    n: 4,
    title: 'A boat on the horizon',
    goal: 'Meet your first friend (focus attracts them)',
    unlocked: (p) => p.friends >= 1,
    progress: (p) => [Math.min(1, p.friends), 1],
    reveal: 'A little boat now rests by the dock.',
    reward: 40,
    beats: [
      { scene: 'before', mood: 'sad', text: "I'll be honest. Before you came, I talked to my orange. A lot. It never talked back." },
      { scene: 'before', mood: 'curious', text: 'Then a boat appeared. Someone saw the steam from far away and came to say hi.' },
      { scene: 'after', mood: 'happy', text: "I'm not alone anymore. And neither are you. The boat is staying, just in case." },
    ],
  },
  {
    n: 5,
    title: 'Lanterns at dusk',
    goal: 'Reach level 4',
    unlocked: (p) => p.level >= 4,
    progress: (p) => [Math.min(4, p.level), 4],
    reveal: 'The island grew again, and lanterns glow around the spring at night.',
    reward: 60,
    beats: [
      { scene: 'before', mood: 'sleepy', text: 'Evenings used to be dark here. I would just float and count stars. Up to 4. I fall asleep at 4.' },
      { scene: 'before', mood: 'curious', text: "You've been showing up again and again. Little by little. That kind of light adds up." },
      { scene: 'after', mood: 'proud', text: 'Lanterns! Now the island glows at night. Anyone lost at sea can find us.' },
    ],
  },
  {
    n: 6,
    title: 'The island festival',
    goal: 'Meet 4 friends',
    unlocked: (p) => p.friends >= 4,
    progress: (p) => [Math.min(4, p.friends), 4],
    reveal: 'Festival flags flutter over a full, happy island.',
    reward: 100,
    beats: [
      { scene: 'before', mood: 'happy', text: 'Four friends! The spring is crowded. Someone keeps stealing my spot. I let them.' },
      { scene: 'before', mood: 'thinking', text: 'Remember the cold, empty sandbar? Me neither. Okay I do. It was sad.' },
      { scene: 'after', mood: 'proud', text: "Let's throw a festival. For every small thing you did. This island is all of them." },
    ],
  },
];

export const MAX_STAGE = CHAPTERS.length;

/** The next chapter to unlock, if any. */
export function nextChapter(stage: number): Chapter | undefined {
  return CHAPTERS[stage];
}
