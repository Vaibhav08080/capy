/**
 * Mochi's voice — one place for everything he says on the island.
 *
 * Who he is: a slow, literal-minded capybara who washed up on a cold sandbar with one
 * orange (Pip). Short sentences, warm and a little dry. Never guilt. Proud in specifics.
 * He never says "XP", "streak" or "level" — he says warmth, days, lines on the palm.
 *
 * How it works:
 *   buildLineCtx(state)  → what's going on right now (time, habits, days away, notes…)
 *   mochiSay(ctx, recent) → picks the most fitting line he hasn't said lately.
 * Lines are grouped by priority: a "welcome back" beats a milestone beats all-done beats
 * the time of day. About 1 in 5 everyday lines is a musing or a capybara "fact".
 */
import type { TimeOfDay } from '@/components/island/IslandScene';
import { getFriend } from '@/data/friends';
import { addDays, type DayKey } from './dates';

export type LineCtx = {
  time: TimeOfDay;
  hour: number;
  stage: number; // 0 = the spring is still cold
  openHabits: string[]; // names of habits still open today
  total: number;
  doneCount: number;
  streak: number;
  best: number;
  daysAway: number; // days since the app was last opened (0 = same day)
  freezeNotice: number; // missed days a Hot-Spring Day just covered
  hasHabits: boolean;
  friendNames: string[];
  focusCount: number; // finished focus sessions, ever
  yesterdayNote?: string; // a note you wrote after yesterday's focus
  lastIntention?: string; // what you focused on most recently (today)
  petToday: boolean;
  unreadMail: number;
  /** What Mochi is wishing for (a shop item name). */
  wish?: string;
  /** Today's island event line (Yuzu Day, Diwali…), said once. */
  eventLine?: { id: string; text: string };
  /** An answer to one of his questions, ready to be brought up again. */
  callback?: { qid: string; text: string };
};

type Line = { id: string; say: (c: LineCtx) => string; when?: (c: LineCtx) => boolean };
type Group = { when: (c: LineCtx) => boolean; lines: Line[] };

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const things = (n: number) => `${n} small thing${n === 1 ? '' : 's'}`;
const habit = (c: LineCtx) => c.openHabits[0] ?? 'a small thing';
const friend = (c: LineCtx) => pick(c.friendNames) ?? 'Someone';
const cold = (c: LineCtx) => c.stage === 0;
const warm = (c: LineCtx) => c.stage >= 1;
const allDone = (c: LineCtx) => c.total > 0 && c.doneCount >= c.total;

// Highest priority first. The first group whose `when` matches AND has an unused line wins.
const GROUPS: Group[] = [
  {
    // a saved warm day covered the gap overnight
    when: (c) => c.freezeNotice > 0,
    lines: [
      { id: 'freeze1', say: (c) => `You missed ${c.freezeNotice === 1 ? 'yesterday' : `${c.freezeNotice} days`}, so I kept the spring warm for you. That's what saved warm days are for.` },
    ],
  },
  {
    when: (c) => !!c.eventLine,
    lines: [{ id: 'event', say: (c) => c.eventLine!.text }],
  },
  {
    when: (c) => c.unreadMail > 0,
    lines: [
      { id: 'mail1', say: () => 'There\'s a postcard in the mailbox. I didn\'t read it. (I read it.)' },
      { id: 'mail2', say: () => 'Mail! The little flag is up. I put it up myself. Go look.' },
    ],
  },
  {
    when: (c) => c.daysAway >= 7,
    lines: [
      { id: 'away7a', say: () => 'You came back. That\'s the hardest part, and you already did it.' },
      { id: 'away7b', say: () => 'The water\'s cool, but it remembers you. One small thing and it\'ll steam again.' },
      { id: 'away7c', say: () => 'I didn\'t count the days. Okay, I did. I lost track at 4. Welcome back.' },
    ],
  },
  {
    when: (c) => c.daysAway >= 4,
    lines: [
      { id: 'away4a', say: () => 'Oh! Oh. Hi. Hold on, let me get Pip back on my head. Hi.' },
      { id: 'away4b', say: (c) => (c.stage >= 5 ? 'I kept the lanterns on every night. Just in case. And here you are.' : 'I kept looking at the horizon. And here you are.') },
    ],
  },
  {
    when: (c) => c.daysAway >= 2,
    lines: [
      { id: 'away2a', say: (c) => (cold(c) ? 'You\'re back. Still chilly, but it\'s less cold with you here.' : 'You\'re back. It got a bit chilly. Watch, it\'s warming already.') },
      { id: 'away2b', say: () => 'Hi. I missed you. Just a normal amount. Okay, a lot.' },
      { id: 'away2c', when: (c) => c.friendNames.length > 0, say: (c) => `${friend(c)} asked where you were. I said "resting". Was that right?` },
    ],
  },
  {
    when: (c) => c.daysAway === 1,
    lines: [
      { id: 'away1a', say: (c) => (c.friendNames.includes('Nemu') ? 'There you are. I saved your spot. Nobody sat in it. (Nemu tried.)' : 'There you are. I saved your spot. Nobody sat in it.') },
      { id: 'away1b', say: () => 'Yesterday was quiet. Today\'s a new pond.' },
    ],
  },
  {
    // milestones (once each, picked up the day they happen)
    when: (c) => [3, 7, 14, 30].includes(c.streak),
    lines: [
      { id: 'ms3', when: (c) => c.streak === 3, say: () => 'Three lines on the palm now. 1, 2, 3. I counted all of them myself.' },
      { id: 'ms7', when: (c) => c.streak === 7, say: () => 'Seven days. That\'s more than 4. That\'s a lot more than 4.' },
      { id: 'ms14', when: (c) => c.streak === 14, say: () => 'Two weeks. The palm is running out of room. I might start on the other palm.' },
      { id: 'ms30', when: (c) => c.streak === 30, say: () => 'Thirty days. I made you a small crown out of grass. It\'s on the dock. Don\'t look yet.' },
    ],
  },
  {
    when: (c) => c.streak > 3 && c.streak === c.best && c.streak > 7,
    lines: [{ id: 'best', say: () => 'This is the longest you\'ve ever kept coming back. I want that on a flag.' }],
  },
  {
    // he remembers what you told him
    when: (c) => !!c.yesterdayNote,
    lines: [{ id: 'note', say: (c) => `Yesterday you told me: "${c.yesterdayNote}". I've been thinking about it. Nice work.` }],
  },
  {
    when: (c) => !!c.callback,
    lines: [{ id: 'callback', say: (c) => c.callback!.text }],
  },
  {
    when: (c) => !c.hasHabits,
    lines: [
      { id: 'nohab1', say: (c) => (cold(c) ? 'The spring\'s cold. Got one small thing we could try?' : 'No little things planted yet. Want to plant one?') },
    ],
  },
  {
    when: allDone,
    lines: [
      { id: 'done1', say: () => 'All done. Now we do nothing, on purpose.' },
      { id: 'done2', say: () => 'Everything\'s done. I\'m going to float until I\'m basically a raft.' },
      { id: 'done3', when: warm, say: () => 'All done! The steam is so tall today. Pip had to duck.' },
      { id: 'done4', when: cold, say: () => 'All done. I think the water got a tiny bit warmer. My toe says yes.' },
      { id: 'done5', when: (c) => c.time === 'night', say: () => 'All done. Lanterns on, eyes off. Night.' },
      { id: 'done6', when: (c) => !!c.lastIntention, say: (c) => `${c.lastIntention}, done. I stayed still the whole time. Very supportive stillness.` },
    ],
  },
  {
    // the cold first island: everything is about warming the spring
    when: cold,
    lines: [
      { id: 'cold1', say: (c) => (c.hour < 12 ? 'Morning. Brr. Still cold. Maybe a small thing would help?' : 'Brr. Every little thing warms this spring a bit.') },
      { id: 'cold2', say: (c) => `Still cold. ${things(c.openHabits.length)} might help.` },
      { id: 'cold3', say: () => 'I tested the water with one toe. Cold. I put the toe back.' },
      { id: 'cold4', say: () => 'It\'s just me and Pip out here. And now you. That\'s three.' },
    ],
  },
  {
    // everyday: mostly time of day, sometimes a musing or a fact
    when: () => true,
    lines: [
      // morning
      { id: 'm1', when: (c) => c.hour >= 5 && c.hour < 12, say: () => 'Morning. I tested the water with one toe. It\'s good. Come in.' },
      { id: 'm2', when: (c) => c.hour >= 5 && c.hour < 12, say: () => 'Morning. Pip\'s balanced. I\'m balanced. Mostly.' },
      { id: 'm3', when: (c) => c.hour >= 5 && c.hour < 9, say: () => 'Up early? Me too. Well. I was up. My eyes weren\'t.' },
      { id: 'm4', when: (c) => c.hour >= 5 && c.hour < 12 && c.openHabits.length > 0, say: (c) => `Morning. ${habit(c)} first? It's a nice small one.` },
      { id: 'm5', when: (c) => c.hour >= 5 && c.hour < 12, say: () => 'The sun came up again. It does that. I\'m still impressed.' },
      // afternoon
      { id: 'a1', when: (c) => c.hour >= 12 && c.time === 'day', say: () => 'Afternoon soak. Best soak. Don\'t tell the morning soak.' },
      { id: 'a2', when: (c) => c.hour >= 12 && c.time === 'day' && c.openHabits.length > 0, say: (c) => `${things(c.openHabits.length)} left. We have all afternoon.` },
      { id: 'a3', when: (c) => c.time === 'day' && c.openHabits.length > 0, say: (c) => `I've been chewing the same leaf for an hour. Want to do ${habit(c)} while I finish?` },
      { id: 'a4', when: (c) => c.openHabits.length > 0, say: (c) => `${things(c.openHabits.length)} today. I'll be right here, soaking.` },
      // evening / night
      { id: 'e1', when: (c) => c.time === 'evening', say: () => 'The sky\'s going orange. Pip feels seen.' },
      { id: 'e2', when: (c) => c.time === 'evening' && c.openHabits.length > 0, say: (c) => `The breeze smells like oranges. ${habit(c)} next?` },
      { id: 'e3', when: (c) => c.time === 'evening' && c.stage >= 5, say: () => 'Evening. The lanterns are on. You found your way.' },
      { id: 'n1', when: (c) => c.time === 'night', say: () => 'Night soak. No rush. The stars aren\'t going anywhere.' },
      { id: 'n2', when: (c) => c.time === 'night', say: () => 'I counted the stars. 1, 2, 3, 4… I\'ll finish tomorrow.' },
      { id: 'n3', when: (c) => c.time === 'night' && c.openHabits.length > 0, say: (c) => `It's late. ${habit(c)} can sleep till tomorrow. So can you.` },
      { id: 'n4', when: (c) => c.openHabits.length > 0, say: (c) => `${c.openHabits.length} left. Capybaras do everything slowly. It still gets done.` },
      // musings
      { id: 'mu1', say: () => 'Do you think Pip knows he\'s an orange?' },
      { id: 'mu2', say: () => 'I tried to swim to the horizon once. It moved. Rude.' },
      { id: 'mu3', when: (c) => c.friendNames.includes('Auntie Yuzu'), say: () => 'Auntie Yuzu made soup again. I said "just a little". It was not a little.' },
      { id: 'mu4', say: () => 'If I sit still long enough, a bird lands on me. It\'s my best skill.' },
      { id: 'mu5', say: () => 'I found a shell shaped like an ear. I told it a secret.' },
      { id: 'mu6', say: () => 'Sometimes I think about the barge. Then I think about the water. The water wins.' },
      { id: 'mu7', say: () => 'Not today\'s problem. That\'s my motto. I have one motto.' },
      { id: 'mu8', say: () => 'The tide brought a sock. Just one. Somewhere out there, someone has one sock.' },
      { id: 'mu9', say: () => 'Balanced Pip all night. Didn\'t drop him once. (I dropped him twice.)' },
      { id: 'wish1', when: (c) => !!c.wish, say: (c) => `I keep dreaming about a ${c.wish!.toLowerCase()}. No pressure. (A little pressure.)` },
      { id: 'wish2', when: (c) => !!c.wish, say: (c) => `If a ${c.wish!.toLowerCase()} ever washed up here, I'd cry. Happy tears.` },
      // capybara facts, told as gossip
      { id: 'f1', say: () => 'Fact: capybaras can hold their breath for 5 minutes. I\'ve done 4. Then I got bored.' },
      { id: 'f2', say: () => 'Fact: we\'re the biggest rodents in the world. I prefer "most huggable".' },
      { id: 'f3', say: () => 'Fact: other animals like to sit on capybaras. Birds, ducks, monkeys. I\'m very popular.' },
      { id: 'f4', say: () => 'Fact: our teeth never stop growing. That\'s why I\'m always chewing. Not snacking. Maintenance.' },
      { id: 'f5', say: () => 'Fact: in Japan, capybaras get yuzu baths in winter. I\'m just saying.' },
      { id: 'f6', say: () => 'Fact: we nap in tiny bits all day. I\'m not lazy. I\'m biologically efficient.' },
    ],
  },
];

/** Pick what Mochi says now. `recent` = ids he said lately (avoid repeats). */
export function mochiSay(c: LineCtx, recent: string[] = []): { id: string; text: string } {
  for (const g of GROUPS) {
    if (!g.when(c)) continue;
    const ok = g.lines.filter((l) => (l.when ? l.when(c) : true));
    const fresh = ok.filter((l) => !recent.includes(l.id));
    // one-time-ish groups (welcome back, milestones, notes) are skipped once said
    const isEveryday = g === GROUPS[GROUPS.length - 1] || g.when === cold || g.when === allDone || g.lines[0]?.id === 'mail1' || g.lines[0]?.id === 'callback' || g.lines[0]?.id === 'event';
    if (fresh.length === 0 && !isEveryday) continue;
    const pool = fresh.length > 0 ? fresh : ok;
    if (pool.length === 0) continue;
    const line = pick(pool);
    return { id: line.id, text: line.say(c) };
  }
  return { id: 'fallback', text: 'Just soaking. You?' };
}

/** Tapping Mochi: short, playful, never the same twice in a row. */
const PET_LINES = [
  'Hehe. Again? Okay. Again.',
  'Careful, Pip\'s balanced. …Okay, it\'s fine.',
  'That\'s the spot. You found the spot.',
  'I\'m going to remember that. I don\'t remember much.',
  'Warm hands. Or warm water. Hard to tell.',
  'Mm. I\'m a very good capybara, I think.',
];
export function petLine(recent: string[] = []): { id: string; text: string } {
  const fresh = PET_LINES.map((t, i) => ({ id: `pet${i}`, text: t })).filter((l) => !recent.includes(l.id));
  return pick(fresh.length ? fresh : PET_LINES.map((t, i) => ({ id: `pet${i}`, text: t })));
}

/** Gather the context from the store's state. Kept here so screens stay simple. */
export function buildLineCtx(input: {
  time: TimeOfDay;
  stage: number;
  openHabits: string[];
  total: number;
  doneCount: number;
  streak: number;
  best: number;
  daysAway: number;
  freezeNotice: number;
  hasHabits: boolean;
  friendIds: string[];
  sessions: { day: DayKey; completed: boolean; note?: string; intention: string }[];
  today: DayKey;
  petToday: boolean;
  unreadMail: number;
  callback?: { qid: string; text: string };
  eventLine?: { id: string; text: string };
  wish?: string;
}): LineCtx {
  const yesterday = addDays(input.today, -1);
  const noteSession = [...input.sessions].reverse().find((s) => s.day === yesterday && s.note && s.note.trim());
  const todayFocus = [...input.sessions].reverse().find((s) => s.day === input.today && s.completed && s.intention.trim());
  const shorten = (t: string) => (t.length > 40 ? `${t.slice(0, 38).trim()}…` : t);
  return {
    time: input.time,
    hour: new Date().getHours(),
    stage: input.stage,
    openHabits: input.openHabits,
    total: input.total,
    doneCount: input.doneCount,
    streak: input.streak,
    best: input.best,
    daysAway: input.daysAway,
    freezeNotice: input.freezeNotice,
    hasHabits: input.hasHabits,
    friendNames: input.friendIds.map((id) => getFriend(id)?.name).filter((n): n is string => !!n),
    focusCount: input.sessions.filter((s) => s.completed).length,
    yesterdayNote: noteSession?.note ? shorten(noteSession.note.trim()) : undefined,
    lastIntention: todayFocus ? shorten(todayFocus.intention.trim()) : undefined,
    petToday: input.petToday,
    unreadMail: input.unreadMail,
    callback: input.callback,
    eventLine: input.eventLine,
    wish: input.wish,
  };
}
