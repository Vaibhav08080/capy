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

import { rollNewFriend } from '@/data/friends';
import { CHAPTERS, nextChapter, type StoryProgress } from '@/data/story';
import { getItem } from '@/data/items';
import { addDays, daysBetween, type DayKey, toDayKey, todayKey } from '@/lib/dates';
import {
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
import type { ActiveSession, FocusMode, FocusSession, Habit, PlacedItem, SessionReward, ToggleResult } from './types';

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
  /** Unlock the next chapter if its goal is met. Returns the chapter number unlocked, or null. */
  advanceStory: () => number | null;
  clearPendingChapter: () => void;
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
  addSessionNote: (sessionId: string, note: string) => void;

  buyItem: (itemId: string) => { ok: true; uid: string } | { ok: false; reason: string };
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
    focusDone: s.sessions.filter((x) => x.completed).length,
    itemsOwned: Object.values(s.inventory).reduce((n, c) => n + c, 0),
    friends: Object.keys(s.friends).length,
    level: levelInfo(s.xp).level,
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
        if (!chapter || s.pendingChapter !== null) return null;
        if (!chapter.unlocked(storyProgress(s))) return null;
        set({ storyStage: s.storyStage + 1, pendingChapter: chapter.n, oranges: s.oranges + chapter.reward });
        return chapter.n;
      },
      clearPendingChapter: () => set({ pendingChapter: null }),
      markFirst: (key) => set((s) => ({ firsts: { ...s.firsts, [key]: true } })),
      resetProgress: () => set({ ...initialState() }),

      // ───────────── Habits ─────────────
      addHabit: (habit) => set((s) => ({ habits: [...s.habits, { ...habit, id: makeId(), createdOn: todayKey() }] })),

      updateHabit: (id, patch) => set((s) => ({ habits: s.habits.map((h) => (h.id === id ? { ...h, ...patch } : h)) })),

      deleteHabit: (id) =>
        set((s) => ({
          habits: s.habits.filter((h) => h.id !== id),
          completions: Object.fromEntries(Object.entries(s.completions).map(([d, ids]) => [d, ids.filter((x) => x !== id)])),
        })),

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
        const open = s.habits.filter((h) => isHabitOpen(h, day, nextCompletions));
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
          return { skips: { ...s.skips, [day]: list.includes(habitId) ? list.filter((x) => x !== habitId) : [...list, habitId] } };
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
          },
        }),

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

        const guaranteed = s.sessionsSinceFriend + 1 >= FRIEND_PITY;
        const friend = guaranteed || Math.random() < friendChance(minutes) ? rollNewFriend(Object.keys(s.friends)) : null;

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
          sessionsSinceFriend: friend ? 0 : s.sessionsSinceFriend + 1,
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
        if (!item) return { ok: false, reason: 'Not found' };
        if (levelInfo(s.xp).level < item.minLevel) return { ok: false, reason: `Unlocks at level ${item.minLevel}` };
        if (s.oranges < item.price) return { ok: false, reason: `${item.price - s.oranges} more oranges needed` };
        set({ oranges: s.oranges - item.price, inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] ?? 0) + 1 } });
        const uid = get().placeItem(itemId);
        return { ok: true, uid: uid ?? '' };
      },

      placeItem: (itemId) => {
        const s = get();
        const owned = s.inventory[itemId] ?? 0;
        const used = s.placed.filter((p) => p.itemId === itemId).length;
        if (used >= owned) return null;
        const uid = makeId();
        const jitter = () => (Math.random() - 0.5) * 0.16;
        set({ placed: [...s.placed, { uid, itemId, x: 0.5 + jitter(), y: 0.66 + jitter() * 0.4, flipped: false }] });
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
        if (!active.has(yesterday) && active.has(addDays(yesterday, -1)) && freezes > 0) {
          freezes -= 1;
          frozenDays = [...frozenDays, yesterday];
        }
        // every 7 consecutive active days ending yesterday earns a Hot-Spring Day back
        let run = 0;
        let d = yesterday;
        const withFrozen = new Set([...active, ...frozenDays]);
        while (withFrozen.has(d) && run < 7) {
          run++;
          d = addDays(d, -1);
        }
        if (run === 7 && !frozenDays.includes(yesterday)) freezes = Math.min(3, freezes + 1);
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
      migrate: (persisted, version) => {
        const old = (persisted ?? {}) as Record<string, any>;
        if (version === 2) {
          // v3 adds the story: give existing players the chapters they've already earned (silently)
          const merged = { ...initialState(), ...old } as GameState;
          const p = storyProgress(merged);
          let stage = 0;
          while (CHAPTERS[stage]?.unlocked(p)) stage++;
          return { ...merged, storyStage: stage };
        }
        if (version < 2) {
          // v1 → v2: keep progress, drop items that no longer exist, rename fields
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
          } as GameState;
        }
        return old as GameState;
      },
    },
  ),
);
