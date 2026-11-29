/**
 * The whole app state in ONE zustand store, saved on the phone (AsyncStorage). No server.
 *
 * Read:   const oranges = useGameStore((s) => s.oranges);
 * Write:  useGameStore.getState().toggleHabit(id)
 *
 * Select the smallest piece you need so components only re-render when it changes.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { clampToIsland } from '@/lib/islandGeometry';
import { rollNewFriend } from '@/data/friends';
import { challengeFor, getChallenge } from '@/data/challenges';
import { islandEvent } from '@/data/events';
import { nextPostcard } from '@/data/postcards';
import { CHAPTERS, nextChapter, type StoryProgress } from '@/data/story';
import { SHOP_ITEMS, getItem } from '@/data/items';
import { addDays, daysBetween, type DayKey, toDayKey, todayKey } from '@/lib/dates';
import {
  MIN_FRIEND_MINUTES,
  activeDaySet,
  ALL_DONE_BONUS,
  BACKFILL_DAYS,
  FRIEND_PITY,
  focusReward,
  friendChance,
  HABIT_REWARD,
  isHabitOpen,
  levelInfo,
  STOPWATCH_LIMIT_MIN,
} from '@/lib/progress';
import type { ActiveSession, FocusMode, FocusSession, Habit, Mail, PlacedItem, QuestionAnswer, SessionReward, Todo, ToggleResult } from './types';

const TODO_REWARD = 2;
const TODO_DAILY_CAP = 5;
const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

type GameState = {
  // profile
  hasOnboarded: boolean;
  capyName: string;
  haptics: boolean;
  sound: boolean;
  /** Soft rain during focus sessions. */
  ambient: boolean;
  /** Daily reminder hour (0..23) or null for off. */
  reminderHour: number | null;
  /** Story: chapters completed (= island stage) and a chapter waiting to be shown. */
  storyStage: number;
  pendingChapter: number | null;
  /** Day the last chapter played, so at most one chapter unlocks per day. */
  lastChapterDay: DayKey | null;
  /** A friend who arrived but hasn't been met yet (survives closing the app on the reward screen). */
  pendingFriend: string | null;
  /** Last day the app was opened (for "welcome back"). */
  lastSeenDay: DayKey | null;
  /** Days Mochi already said hello on (welcome-back plays once per day). */
  greetedDay: DayKey | null;
  /** Ids of Mochi's recent lines, newest last, so he doesn't repeat himself. */
  recentLines: string[];
  /** Set when a Hot-Spring Day covered missed days overnight; Mochi mentions it once. */
  freezeNotice: number;
  /** Postcards in the dock mailbox (text is frozen when it arrives). */
  mail: Mail[];
  lastMailDay: DayKey | null;
  /** Answers to Mochi's daily question; he brings them up again later. */
  answers: QuestionAnswer[];
  /** Day the "while you were away" card was closed. */
  diaryClosedDay: DayKey | null;
  /** How many days you'd been away when you first opened the app today. */
  awayToday: number;
  /** The day you first arrived (for the island anniversary). */
  startedDay: DayKey | null;
  /** Mochi's current wish (a shop item) and when he made it. */
  wish: { itemId: string; day: DayKey } | null;
  lastBackupDay: DayKey | null;
  /** Simple one-off tasks (besides habits). */
  todos: Todo[];
  /** Today's daily challenge, and whether it's been paid. */
  challenge: { day: DayKey; id: string; done: boolean } | null;
  /** Pomodoro: offer a short break after each focus session. */
  breaks: boolean;
  breakMinutes: number;
  todoPaidDay: DayKey | null;
  todoPaidToday: string[];
  /** One-time "first win" moments already shown. */
  firsts: Record<string, boolean>;

  // economy
  oranges: number;
  xp: number;

  // habits
  habits: Habit[];
  completions: Record<DayKey, string[]>;
  /** Oranges actually paid for each check (so un-checking takes back exactly that). key = `${day}|${id}` */
  paid: Record<string, number>;
  skips: Record<DayKey, string[]>;
  bonusDays: Record<DayKey, boolean>;

  // streak protection ("Hot-Spring Days")
  freezes: number;
  frozenDays: DayKey[];
  lastRollover: DayKey | null;

  // focus
  activeSession: ActiveSession | null;
  sessions: FocusSession[];
  sessionsSinceFriend: number;
  lastReward: SessionReward | null;

  // island
  inventory: Record<string, number>;
  placed: PlacedItem[];
  friends: Record<string, DayKey>;

  // bond with Mochi
  bond: number;
  lastPetDay: DayKey | null;
};

type GameActions = {
  completeOnboarding: (name: string, habits: Omit<Habit, 'id' | 'createdOn'>[]) => void;
  setCapyName: (name: string) => void;
  setHaptics: (on: boolean) => void;
  setSound: (on: boolean) => void;
  setAmbient: (on: boolean) => void;
  setReminderHour: (hour: number | null) => void;
  /** Unlock the next chapter if its goal is met (max one per day). Returns its number, or null. */
  advanceStory: () => number | null;
  /** Called when the cutscene ends: the island grows and the reward is paid. */
  completeChapter: () => void;
  clearPendingFriend: () => void;
  /** Mark today as seen; returns how many days since the last visit (0 = same day). */
  markSeen: () => number;
  markGreeted: () => void;
  rememberLine: (id: string) => void;
  clearFreezeNotice: () => void;
  /** If you did anything since the last postcard, one arrives (max one per day). */
  deliverMail: () => Mail | null;
  openMail: (id: string) => void;
  answerQuestion: (qid: string, label: string) => void;
  markCalledBack: (qid: string) => void;
  closeDiary: () => void;
  /** Mochi picks something from the shop to dream about (a new one each week, or once granted). */
  refreshWish: () => void;
  markBackedUp: () => void;
  /** New order of habit ids (drag to reorder). */
  reorderHabits: (ids: string[]) => void;
  addTodo: (text: string) => void;
  toggleTodo: (id: string) => { oranges: number } | null;
  deleteTodo: (id: string) => void;
  clearDoneTodos: () => void;
  /** Make sure today has a challenge; pays it once its goal is met. Returns oranges paid now (0 if none). */
  checkChallenge: () => number;
  setBreaks: (on: boolean) => void;
  setBreakMinutes: (m: number) => void;
  markFirst: (key: string) => void;
  resetProgress: () => void;

  addHabit: (habit: Omit<Habit, 'id' | 'createdOn'>) => void;
  updateHabit: (id: string, patch: Partial<Omit<Habit, 'id' | 'createdOn'>>) => void;
  deleteHabit: (id: string) => void;
  toggleHabit: (habitId: string, day?: DayKey) => ToggleResult | null;
  toggleSkip: (habitId: string, day?: DayKey) => void;

  startSession: (o: { intention: string; mode: FocusMode; minutes: number; strict: boolean }) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  finishSession: () => SessionReward | null;
  giveUpSession: () => void;
  /** Strict mode: remember when the app went to the background (null = back). */
  markBackgrounded: (at: number | null) => void;
  addSessionNote: (sessionId: string, note: string) => void;

  buyItem: (itemId: string) => { ok: true; uid: string; grantedWish?: boolean } | { ok: false; reason: string };
  placeItem: (itemId: string) => string | null;
  moveItem: (uid: string, x: number, y: number) => void;
  flipItem: (uid: string) => void;
  storeItem: (uid: string) => void;

  petMochi: () => boolean; // true if it raised the bond today
  dailyRollover: () => void;
};

const initialState = (): GameState => ({
  hasOnboarded: false,
  capyName: 'Mochi',
  haptics: true,
  sound: true,
  ambient: true,
  reminderHour: null,
  storyStage: 0,
  pendingChapter: null,
  lastChapterDay: null,
  pendingFriend: null,
  lastSeenDay: null,
  greetedDay: null,
  recentLines: [],
  freezeNotice: 0,
  mail: [],
  lastMailDay: null,
  answers: [],
  diaryClosedDay: null,
  awayToday: 0,
  startedDay: null,
  wish: null,
  lastBackupDay: null,
  todos: [],
  challenge: null,
  breaks: true,
  breakMinutes: 5,
  todoPaidDay: null,
  todoPaidToday: [],
  firsts: {},
  oranges: 60,
  xp: 0,
  habits: [],
  completions: {},
  paid: {},
  skips: {},
  bonusDays: {},
  freezes: 2,
  frozenDays: [],
  lastRollover: null,
  activeSession: null,
  sessions: [],
  sessionsSinceFriend: 0,
  lastReward: null,
  inventory: {},
  placed: [],
  friends: {},
  bond: 0,
  lastPetDay: null,
});

/** Numbers the story chapters check against. */
export function storyProgress(s: Pick<GameState, 'completions' | 'sessions' | 'inventory' | 'friends' | 'xp'>): StoryProgress {
  return {
    totalChecks: Object.values(s.completions).reduce((n, ids) => n + ids.length, 0),
    focusDone: s.sessions.filter((x) => x.completed && x.minutes >= MIN_FRIEND_MINUTES).length,
    itemsOwned: Object.values(s.inventory).reduce((n, c) => n + c, 0),
    friends: Object.keys(s.friends).length,
    level: levelInfo(s.xp).level,
    activeDays: activeDaySet(s.completions, s.sessions.filter((x) => x.completed).map((x) => x.day), []).size,
  };
}

/** Seconds of real focus (excludes paused time). */
export function elapsedSeconds(session: ActiveSession, now = Date.now()): number {
  const end = session.pausedAt ?? now;
  return Math.max(0, (end - session.startedAt - session.pausedTotalMs) / 1000);
}

/** Has a timer session already run out (or a stopwatch hit its limit)? */
export function sessionIsOver(session: ActiveSession, now = Date.now()) {
  const e = elapsedSeconds(session, now);
  return session.mode === 'timer' ? e >= session.plannedSeconds : e >= STOPWATCH_LIMIT_MIN * 60;
}

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState(),

      // ───────────── Profile ─────────────
      completeOnboarding: (name, habits) => {
        const today = todayKey();
        set({
          hasOnboarded: true,
          capyName: name.trim() || 'Mochi',
          habits: habits.map((h) => ({ ...h, id: makeId(), createdOn: today })),
          lastRollover: today,
          startedDay: today,
        });
      },
      setCapyName: (name) => set({ capyName: name.trim() || 'Mochi' }),
      setHaptics: (on) => set({ haptics: on }),
      setSound: (on) => set({ sound: on }),
      setAmbient: (on) => set({ ambient: on }),
      setReminderHour: (hour) => set({ reminderHour: hour }),

      advanceStory: () => {
        const s = get();
        const chapter = nextChapter(s.storyStage);
        if (!chapter || s.pendingChapter !== null || s.lastChapterDay === todayKey()) return null;
        if (!chapter.unlocked(storyProgress(s))) return null;
        // the island does NOT grow yet: that's the cutscene's job (see completeChapter)
        set({ pendingChapter: chapter.n });
        return chapter.n;
      },
      clearPendingFriend: () => set({ pendingFriend: null }),
      markSeen: () => {
        const s = get();
        const today = todayKey();
        const away = s.lastSeenDay ? Math.max(0, daysBetween(s.lastSeenDay, today)) : 0;
        if (s.lastSeenDay !== today) set({ lastSeenDay: today, awayToday: away });
        return away;
      },
      markGreeted: () => set({ greetedDay: todayKey() }),
      rememberLine: (id) => set((s) => ({ recentLines: [...s.recentLines.filter((x) => x !== id), id].slice(-40) })),
      clearFreezeNotice: () => set({ freezeNotice: 0 }),

      deliverMail: () => {
        const s = get();
        const today = todayKey();
        if (s.lastMailDay === today) return null;
        // festival postcards arrive on the day, whatever you did yesterday
        const firstDay = s.startedDay ?? Object.keys(s.completions).sort()[0] ?? null;
        const ev = islandEvent(today, firstDay);
        if (ev?.postcard && !s.mail.some((m) => m.id === ev.id)) {
          const mail: Mail = { id: ev.id, from: ev.postcard.from, text: ev.postcard.text, gift: ev.postcard.gift, day: today, opened: false };
          set({ mail: [...s.mail, mail], lastMailDay: today });
          return mail;
        }
        const focusDays = s.sessions.filter((x) => x.completed).map((x) => x.day);
        const active = activeDaySet(s.completions, focusDays, []);
        // something happened after the last postcard, and before today
        const since = s.lastMailDay ?? '0000-00-00';
        const earned = [...active].some((d) => d >= since && d < today);
        if (!earned) return null;
        const counts: Record<string, number> = {};
        for (const ids of Object.values(s.completions)) for (const id of ids) counts[id] = (counts[id] ?? 0) + 1;
        const topId = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
        const ctx = {
          stage: s.storyStage,
          friendIds: Object.keys(s.friends),
          activeDays: active.size,
          received: s.mail.map((m) => m.id),
          userHabit: s.habits.find((h) => h.id === topId)?.name,
        };
        const card = nextPostcard(ctx);
        if (!card) {
          set({ lastMailDay: today });
          return null;
        }
        const mail: Mail = { id: card.id, from: card.from, text: card.text(ctx), gift: card.gift, day: today, opened: false };
        set({ mail: [...s.mail, mail], lastMailDay: today });
        return mail;
      },
      openMail: (id) =>
        set((s) => {
          const m = s.mail.find((x) => x.id === id);
          if (!m || m.opened) return s;
          const inventory = m.gift ? { ...s.inventory, [m.gift]: (s.inventory[m.gift] ?? 0) + 1 } : s.inventory;
          return { mail: s.mail.map((x) => (x.id === id ? { ...x, opened: true } : x)), inventory };
        }),
      answerQuestion: (qid, label) => set((s) => ({ answers: [...s.answers, { qid, label, day: todayKey(), calledBack: false }] })),
      markCalledBack: (qid) => set((s) => ({ answers: s.answers.map((a) => (a.qid === qid ? { ...a, calledBack: true } : a)) })),
      closeDiary: () => set({ diaryClosedDay: todayKey() }),
      markBackedUp: () => set({ lastBackupDay: todayKey() }),
      reorderHabits: (ids) =>
        set((s) => {
          const byId = new Map(s.habits.map((h) => [h.id, h]));
          const ordered = ids.map((id) => byId.get(id)).filter((h): h is Habit => !!h);
          const rest = s.habits.filter((h) => !ids.includes(h.id));
          return { habits: [...ordered, ...rest] };
        }),
      addTodo: (text) => {
        const t = text.trim();
        if (!t) return;
        set((s) => ({ todos: [...s.todos, { id: makeId(), text: t.slice(0, 80), done: false, createdOn: todayKey() }] }));
      },
      toggleTodo: (id) => {
        const s = get();
        const todo = s.todos.find((x) => x.id === id);
        if (!todo) return null;
        const today = todayKey();
        if (todo.done) {
          // un-ticking takes the orange back only if it was paid today
          const refund = todo.doneOn === today && s.todoPaidToday.includes(id) ? TODO_REWARD : 0;
          set({
            todos: s.todos.map((x) => (x.id === id ? { ...x, done: false, doneOn: undefined } : x)),
            oranges: s.oranges - refund,
            todoPaidToday: s.todoPaidToday.filter((x) => x !== id),
          });
          return { oranges: -refund };
        }
        // small reward, max 5 paid to-dos a day (so it can't be farmed)
        const paidToday = s.todoPaidDay === today ? s.todoPaidToday : [];
        const pay = paidToday.length < TODO_DAILY_CAP ? TODO_REWARD : 0;
        set({
          todos: s.todos.map((x) => (x.id === id ? { ...x, done: true, doneOn: today } : x)),
          oranges: s.oranges + pay,
          todoPaidDay: today,
          todoPaidToday: pay ? [...paidToday, id] : paidToday,
        });
        return { oranges: pay };
      },
      deleteTodo: (id) => set((s) => ({ todos: s.todos.filter((x) => x.id !== id) })),
      clearDoneTodos: () => set((s) => ({ todos: s.todos.filter((x) => !x.done) })),
      checkChallenge: () => {
        const s = get();
        const today = todayKey();
        let ch = s.challenge;
        if (!ch || ch.day !== today) {
          ch = { day: today, id: challengeFor(today, s).id, done: false };
          set({ challenge: ch });
        }
        if (ch.done) return 0;
        const def = getChallenge(ch.id);
        if (!def || !def.done(get(), today)) return 0;
        set({ challenge: { ...ch, done: true }, oranges: get().oranges + def.reward });
        return def.reward;
      },
      setBreaks: (on) => set({ breaks: on }),
      setBreakMinutes: (m) => set({ breakMinutes: Math.max(1, Math.min(30, m)) }),
      refreshWish: () => {
        const s = get();
        const today = todayKey();
        const owned = (id: string) => Object.keys(s.inventory).some((k) => k.split('@')[0] === id);
        if (s.wish && daysBetween(s.wish.day, today) < 7 && !owned(s.wish.itemId)) return;
        const level = levelInfo(s.xp).level;
        const pool = SHOP_ITEMS.filter((i) => i.minLevel <= level && !owned(i.id) && i.price >= 20 && i.price <= Math.max(120, s.oranges + 150));
        if (!pool.length) return set({ wish: null });
        const pick = pool[Number(today.replace(/-/g, '')) % pool.length];
        set({ wish: { itemId: pick.id, day: today } });
      },
      completeChapter: () => {
        const s = get();
        const chapter = CHAPTERS.find((c) => c.n === s.pendingChapter);
        if (!chapter) return set({ pendingChapter: null });
        set({ storyStage: chapter.n, pendingChapter: null, lastChapterDay: todayKey(), oranges: s.oranges + chapter.reward });
      },
      markFirst: (key) => set((s) => ({ firsts: { ...s.firsts, [key]: true } })),
      resetProgress: () => set({ ...initialState() }),

      // ───────────── Habits ─────────────
      addHabit: (habit) => set((s) => ({ habits: [...s.habits, { ...habit, id: makeId(), createdOn: todayKey() }] })),

      updateHabit: (id, patch) => set((s) => ({ habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),

      /**
       * Deleting undoes the checks that could still be unchecked (last BACKFILL_DAYS days),
       * exactly like unchecking would. Older history stays, so past streaks don't break.
       */
      deleteHabit: (id) =>
        set((s) => {
          const today = todayKey();
          const completions = { ...s.completions };
          const paid = { ...s.paid };
          const skips = { ...s.skips };
          let oranges = s.oranges;
          let xp = s.xp;
          for (let back = 0; back <= BACKFILL_DAYS; back++) {
            const day = addDays(today, -back);
            const ids = completions[day] ?? [];
            if (ids.includes(id)) {
              completions[day] = ids.filter((x) => x !== id);
              oranges -= paid[`${day}|${id}`] ?? 0;
              xp = Math.max(0, xp - HABIT_REWARD.xp);
            }
            delete paid[`${day}|${id}`];
            if (skips[day]) skips[day] = skips[day].filter((x) => x !== id);
          }
          return { habits: s.habits.filter((h) => h.id !== id), completions, paid, skips, oranges: Math.max(0, oranges), xp };
        }),

      toggleHabit: (habitId, day = todayKey()) => {
        const s = get();
        const today = todayKey();
        const age = daysBetween(day, today);
        if (age < 0 || age > BACKFILL_DAYS) return null; // future or too old

        const ids = s.completions[day] ?? [];
        const wasDone = ids.includes(habitId);
        const key = `${day}|${habitId}`;
        const before = levelInfo(s.xp).level;

        if (wasDone) {
          // take back exactly what this check paid (+ the day's bonus if it no longer applies)
          const refund = s.paid[key] ?? 0;
          const { [key]: _, ...paid } = s.paid;
          const lostBonus = s.bonusDays[day] && day === today;
          set({
            completions: { ...s.completions, [day]: ids.filter((id) => id !== habitId) },
            paid,
            bonusDays: lostBonus ? { ...s.bonusDays, [day]: false } : s.bonusDays,
            oranges: s.oranges - refund - (lostBonus ? ALL_DONE_BONUS : 0),
            xp: Math.max(0, s.xp - HABIT_REWARD.xp),
          });
          return { done: false, oranges: -(refund + (lostBonus ? ALL_DONE_BONUS : 0)), allDoneBonus: false, leveledUpTo: null };
        }

        // checking: oranges only for today, XP always
        const gain = day === today ? HABIT_REWARD.oranges : 0;
        const nextIds = [...ids, habitId];
        const nextCompletions = { ...s.completions, [day]: nextIds };
        const daySkips = (s.skips[day] ?? []).filter((x) => x !== habitId);
        const open = s.habits.filter((h) => isHabitOpen(h, day, nextCompletions) && !daySkips.includes(h.id));
        const allDone = day === today && open.length > 0 && open.every((h) => nextIds.includes(h.id));
        const bonus = allDone && !s.bonusDays[day];
        const xp = s.xp + HABIT_REWARD.xp;
        const after = levelInfo(xp).level;

        set({
          completions: nextCompletions,
          skips: { ...s.skips, [day]: (s.skips[day] ?? []).filter((x) => x !== habitId) },
          paid: gain ? { ...s.paid, [key]: gain } : s.paid,
          bonusDays: bonus ? { ...s.bonusDays, [day]: true } : s.bonusDays,
          oranges: s.oranges + gain + (bonus ? ALL_DONE_BONUS : 0),
          xp,
        });
        return { done: true, oranges: gain + (bonus ? ALL_DONE_BONUS : 0), allDoneBonus: bonus, leveledUpTo: after > before ? after : null };
      },

      toggleSkip: (habitId, day = todayKey()) =>
        set((s) => {
          const list = s.skips[day] ?? [];
          const nextSkips = list.includes(habitId) ? list.filter((x) => x !== habitId) : [...list, habitId];
          // skipping the last open habit can complete the day → pay the all-done bonus
          const done = s.completions[day] ?? [];
          const open = s.habits.filter((h) => isHabitOpen(h, day, s.completions) && !nextSkips.includes(h.id));
          const bonus = day === todayKey() && !s.bonusDays[day] && done.length > 0 && open.length > 0 && open.every((h) => done.includes(h.id));
          return {
            skips: { ...s.skips, [day]: nextSkips },
            ...(bonus ? { bonusDays: { ...s.bonusDays, [day]: true }, oranges: s.oranges + ALL_DONE_BONUS } : {}),
          };
        }),

      // ───────────── Focus ─────────────
      startSession: ({ intention, mode, minutes, strict }) =>
        set({
          activeSession: {
            intention: intention.trim(),
            mode,
            plannedSeconds: mode === 'timer' ? minutes * 60 : 0,
            strict,
            startedAt: Date.now(),
            pausedAt: null,
            pausedTotalMs: 0,
            backgroundedAt: null,
          },
        }),
      markBackgrounded: (at) => set((s) => (s.activeSession ? { activeSession: { ...s.activeSession, backgroundedAt: at } } : s)),

      pauseSession: () => set((s) => (s.activeSession && !s.activeSession.pausedAt ? { activeSession: { ...s.activeSession, pausedAt: Date.now() } } : s)),

      resumeSession: () =>
        set((s) => {
          const a = s.activeSession;
          if (!a?.pausedAt) return s;
          return { activeSession: { ...a, pausedAt: null, pausedTotalMs: a.pausedTotalMs + (Date.now() - a.pausedAt) } };
        }),

      finishSession: () => {
        const s = get();
        const a = s.activeSession;
        if (!a) return null;
        const seconds = a.mode === 'timer' ? a.plannedSeconds : Math.min(elapsedSeconds(a), STOPWATCH_LIMIT_MIN * 60);
        const minutes = Math.max(1, Math.round(seconds / 60));
        const { oranges, xp } = focusReward(minutes, a.strict);

        // only real focus (10+ min) attracts friends
        const counts = minutes >= MIN_FRIEND_MINUTES;
        // the story promises someone sees the steam: after chapter 3, the first 15+ min focus always brings a friend
        const storyFriend = s.storyStage >= 3 && Object.keys(s.friends).length === 0 && minutes >= 15;
        const guaranteed = counts && (storyFriend || s.sessionsSinceFriend + 1 >= FRIEND_PITY);
        const friend = counts && (guaranteed || Math.random() < friendChance(minutes)) ? rollNewFriend(Object.keys(s.friends)) : null;

        const before = levelInfo(s.xp).level;
        const after = levelInfo(s.xp + xp).level;
        const day = toDayKey(new Date(a.startedAt));
        const session: FocusSession = { id: makeId(), day, intention: a.intention, minutes, completed: true, strict: a.strict };
        const reward: SessionReward = {
          sessionId: session.id,
          minutes,
          oranges,
          xp,
          newFriendId: friend?.id ?? null,
          leveledUpTo: after > before ? after : null,
        };
        set({
          activeSession: null,
          sessions: [...s.sessions, session],
          oranges: s.oranges + oranges,
          xp: s.xp + xp,
          friends: friend ? { ...s.friends, [friend.id]: todayKey() } : s.friends,
          pendingFriend: friend ? friend.id : s.pendingFriend,
          sessionsSinceFriend: friend ? 0 : counts ? s.sessionsSinceFriend + 1 : s.sessionsSinceFriend,
          lastReward: reward,
        });
        return reward;
      },

      giveUpSession: () => {
        const a = get().activeSession;
        if (!a) return;
        // partial minutes still count in stats, but earn nothing
        const session: FocusSession = {
          id: makeId(),
          day: toDayKey(new Date(a.startedAt)),
          intention: a.intention,
          minutes: Math.floor(elapsedSeconds(a) / 60),
          completed: false,
          strict: a.strict,
        };
        set((s) => ({ activeSession: null, sessions: [...s.sessions, session] }));
      },

      addSessionNote: (sessionId, note) => set((s) => ({ sessions: s.sessions.map((x) => (x.id === sessionId ? { ...x, note } : x)) })),

      // ───────────── Island ─────────────
      buyItem: (itemId) => {
        const item = getItem(itemId);
        const s = get();
        if (!item) return { ok: false, reason: 'Hm. That one floated away.' };
        if (levelInfo(s.xp).level < item.minLevel) return { ok: false, reason: `Washes up at level ${item.minLevel}.` };
        if (s.oranges < item.price) return { ok: false, reason: `${item.price - s.oranges} more oranges. Soon.` };
        const grantsWish = s.wish?.itemId === itemId.split('@')[0];
        set({ oranges: s.oranges - item.price, inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] ?? 0) + 1 }, ...(grantsWish ? { wish: null } : {}) });
        const uid = get().placeItem(itemId);
        return { ok: true, uid: uid ?? '', grantedWish: grantsWish };
      },

      placeItem: (itemId) => {
        const s = get();
        const owned = s.inventory[itemId] ?? 0;
        const used = s.placed.filter((p) => p.itemId === itemId).length;
        if (used >= owned) return null;
        const uid = makeId();
        const jitter = () => (Math.random() - 0.5) * 0.16;
        const spot = clampToIsland(0.5 + jitter(), 0.68 + jitter() * 0.4, s.storyStage);
        set({ placed: [...s.placed, { uid, itemId, x: spot.x, y: spot.y, flipped: false }] });
        return uid;
      },

      moveItem: (uid, x, y) => set((s) => ({ placed: s.placed.map((p) => (p.uid === uid ? { ...p, x, y } : p)) })),
      flipItem: (uid) => set((s) => ({ placed: s.placed.map((p) => (p.uid === uid ? { ...p, flipped: !p.flipped } : p)) })),
      storeItem: (uid) => set((s) => ({ placed: s.placed.filter((p) => p.uid !== uid) })),

      // ───────────── Mochi ─────────────
      petMochi: () => {
        const today = todayKey();
        if (get().lastPetDay === today) return false;
        set((s) => ({ bond: s.bond + 1, lastPetDay: today }));
        return true;
      },

      /**
       * Runs when the app opens / resumes. If yesterday was missed but the streak was alive,
       * spend a Hot-Spring Day so the streak survives. Earn one back every 7 active days (max 3).
       */
      dailyRollover: () => {
        const s = get();
        const today = todayKey();
        if (s.lastRollover === today) return;
        const yesterday = addDays(today, -1);
        const focusDays = s.sessions.filter((x) => x.completed).map((x) => x.day);
        const active = activeDaySet(s.completions, focusDays, s.frozenDays);
        let { freezes, frozenDays } = s;

        // Missed days since we last looked (oldest first). If the day before the gap was alive,
        // cover as many missed days as we have Hot-Spring Days for.
        const missed: DayKey[] = [];
        for (let d = yesterday; !active.has(d) && missed.length < 30; d = addDays(d, -1)) missed.unshift(d);
        const beforeGap = addDays(missed[0] ?? today, -1);
        if (missed.length > 0 && missed.length <= freezes && active.has(beforeGap)) {
          freezes -= missed.length;
          frozenDays = [...frozenDays, ...missed];
          set({ freezeNotice: missed.length });
        }

        // every 7th day in an unbroken run earns a Hot-Spring Day back (max 3)
        const alive = new Set([...active, ...frozenDays]);
        let run = 0;
        for (let d = yesterday; alive.has(d); d = addDays(d, -1)) run++;
        if (run > 0 && run % 7 === 0 && active.has(yesterday)) freezes = Math.min(3, freezes + 1);
        set({ freezes, frozenDays, lastRollover: today });
      },
    }),
    {
      name: 'capy-save-v1',
      storage: createJSONStorage(() => AsyncStorage),
      version: 3,
      // Don't save the transient reward screen data forever
      partialize: (s) => {
        const { lastReward: _unused, ...rest } = s;
        return rest as unknown as GameState & GameActions;
      },
      // Each step upgrades one version; they run in order, so a v1 save goes v1 → v2 → v3.
      migrate: (persisted, version) => {
        let save = (persisted ?? {}) as Record<string, any>;
        if (version < 2) save = v1ToV2(save);
        if (version < 3) save = v2ToV3(save);
        return save as GameState;
      },
    },
  ),
);

/** v1 → v2: keep progress, drop items that no longer exist, rename fields. */
function v1ToV2(old: Record<string, any>): Record<string, any> {
  const known = (id: string) => !!getItem(id);
  return {
            ...initialState(),
            hasOnboarded: !!old.hasOnboarded,
            capyName: old.capyName ?? 'Mochi',
            oranges: old.oranges ?? 60,
            xp: old.xp ?? 0,
            habits: old.habits ?? [],
            completions: old.completions ?? {},
            sessions: (old.sessions ?? []).map((x: any) => ({ ...x, strict: !!x.hardcore })),
            inventory: Object.fromEntries(Object.entries(old.inventory ?? {}).filter(([id]) => known(id))),
            placed: (old.placed ?? []).filter((p: PlacedItem) => known(p.itemId)),
            friends: old.friends ?? {},
  };
}

/** v2 → v3 adds the story: existing players silently get the chapters they've already earned. */
function v2ToV3(old: Record<string, any>): Record<string, any> {
  const merged = { ...initialState(), ...old } as GameState;
  const p = storyProgress(merged);
  let stage = 0;
  while (CHAPTERS[stage]?.unlocked(p)) stage++;
  return { ...merged, storyStage: stage };
}
