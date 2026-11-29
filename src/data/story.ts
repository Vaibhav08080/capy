/**
 * The story: Mochi starts alone on a tiny sandbar with a cold spring.
 * Each chapter is unlocked by something real you do, and makes the island grow.
 *
 *   stage = number of chapters completed (0..6) → IslandScene draws that stage
 */
import type { Mood } from '@/components/mochi/Mochi';

export type StoryProgress = {
  totalChecks: number;
  focusDone: number; // finished focus sessions of 10+ minutes
  itemsOwned: number;
  friends: number;
  level: number;
  activeDays: number; // different days you checked something or finished a focus
};

/** A beat: one line of the cutscene. `{friend}` is replaced with the newest friend's name. */
export type Beat = { text: string; mood: Mood; scene: 'before' | 'after'; perfectText?: string };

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

/**
 * Gates are about coming back, not buying or luck: "different days" = calendar days with
 * at least one check or a finished focus (not consecutive).
 */
export const CHAPTERS: Chapter[] = [
  {
    n: 1,
    title: 'Cold Toes',
    goal: 'Check off 3 habits',
    unlocked: (p) => p.totalChecks >= 3,
    progress: (p) => [Math.min(3, p.totalChecks), 3],
    reveal: 'The spring is warm again, and grass is growing.',
    reward: 20,
    beats: [
      { scene: 'before', mood: 'sad', text: 'When I washed up, this spring was cold. I sat in it anyway. Brr.' },
      { scene: 'before', mood: 'curious', text: 'But just now, when you did that small thing… did you feel it? The water moved.' },
      { scene: 'before', mood: 'thinking', text: '*tests with one toe* …Okay. That\'s warmer. That\'s definitely warmer.' },
      { scene: 'after', mood: 'happy', text: 'Steam! Real steam! And grass. You did that by being kind to yourself. Weird. Nice.' },
    ],
  },
  {
    n: 2,
    title: 'Still Water',
    goal: 'Finish a 10-minute focus',
    unlocked: (p) => p.focusDone >= 1,
    progress: (p) => [Math.min(1, p.focusDone), 1],
    reveal: 'Two palm trees sprouted from the quiet.',
    reward: 25,
    beats: [
      { scene: 'before', mood: 'cozy', text: 'While you were focusing, I didn\'t move. Like a rock. A warm rock.' },
      { scene: 'before', mood: 'curious', text: 'And when it\'s that quiet, things in the sand start listening.' },
      { scene: 'after', mood: 'happy', text: 'Two trees. One for me to lean on. And one for…' },
      { scene: 'after', mood: 'thinking', text: '…Well. One for whoever comes. Someone will.' },
      { scene: 'after', mood: 'proud', text: 'I\'m going to scratch a line on the post for every day you show up. I lose track at 4, but I\'ll try.' },
    ],
  },
  {
    n: 3,
    title: 'Driftwood',
    goal: 'Show up on 3 different days',
    unlocked: (p) => p.activeDays >= 3,
    progress: (p) => [Math.min(3, p.activeDays), 3],
    reveal: 'The island grew, and a little dock reached into the sea.',
    reward: 30,
    beats: [
      { scene: 'before', mood: 'curious', text: 'Every day you came back, something washed up. A plank. Another plank. A suspicious sock.' },
      { scene: 'before', mood: 'thinking', text: 'One plank for each day. 1, 2, 3… three! I didn\'t lose count. Pip is impressed.' },
      { scene: 'after', mood: 'proud', text: 'A dock! I built it myself. Mostly. The waves helped.' },
      { scene: 'after', mood: 'cozy', text: 'Now if anyone ever comes, they\'ll have somewhere to step. Just in case.' },
    ],
  },
  {
    n: 4,
    title: 'Someone Saw the Steam',
    goal: 'A 15-minute focus might bring someone…',
    unlocked: (p) => p.friends >= 1,
    progress: (p) => [Math.min(1, p.friends), 1],
    reveal: 'A little boat now rests by the dock.',
    reward: 40,
    beats: [
      { scene: 'before', mood: 'sad', text: 'Can I tell you something? Before you came, I talked to Pip. A lot.' },
      { scene: 'before', mood: 'sad', text: 'He\'s a good listener. He never talks back. That\'s… kind of the problem.' },
      { scene: 'before', mood: 'curious', text: 'Wait. Is that… a boat?' },
      { scene: 'after', mood: 'happy', text: '{friend}! They said they saw steam from way out there. Our steam.' },
      { scene: 'after', mood: 'cozy', text: 'Shade for two. I knew it. The boat\'s staying, by the way. In case more people get cold.' },
    ],
  },
  {
    n: 5,
    title: 'A Light for the Nights',
    goal: 'Show up on 7 different days',
    unlocked: (p) => p.activeDays >= 7,
    progress: (p) => [Math.min(7, p.activeDays), 7],
    reveal: 'The island grew again, and lanterns glow around the spring at night.',
    reward: 60,
    beats: [
      { scene: 'before', mood: 'sleepy', text: 'Nights here used to be very dark. I\'d float and count stars. 1, 2, 3, 4… and then I\'m asleep.' },
      {
        scene: 'before',
        mood: 'thinking',
        text: 'There were some nights you didn\'t come. That\'s okay. People have lives. I kept the water warm anyway.',
        perfectText: 'You\'ve come back every single time. Even on the tired days. I noticed.',
      },
      { scene: 'before', mood: 'curious', text: 'But I kept thinking: what if you got lost on the way back? What if anyone did?' },
      { scene: 'after', mood: 'proud', text: 'Lanterns. Now the island glows. Anyone out there can find their way back.' },
      { scene: 'after', mood: 'cozy', text: 'Including you. Especially you. No matter how long it\'s been.' },
    ],
  },
  {
    n: 6,
    title: 'The Festival of Small Things',
    goal: 'Show up on 14 days, meet 3 friends',
    unlocked: (p) => p.activeDays >= 14 && p.friends >= 3,
    progress: (p) => [Math.min(14, p.activeDays) + Math.min(3, p.friends), 17],
    reveal: 'Festival flags flutter over a full, happy island.',
    reward: 100,
    beats: [
      { scene: 'before', mood: 'happy', text: 'Everyone\'s here. Someone keeps stealing my spot in the spring. I let them. Mostly.' },
      { scene: 'before', mood: 'thinking', text: 'Remember the cold sandbar? The fog? Me neither. …Okay, I do. It was sad. Pip was sad.' },
      { scene: 'after', mood: 'happy', text: 'So I\'m throwing a festival. For every small thing you did.' },
      { scene: 'after', mood: 'proud', text: 'This island is all of them. Every small thing. Thank you for staying.' },
    ],
  },
];

export const MAX_STAGE = CHAPTERS.length;

/** The next chapter to unlock, if any. */
export function nextChapter(stage: number): Chapter | undefined {
  return CHAPTERS[stage];
}
