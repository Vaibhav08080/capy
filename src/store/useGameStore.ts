/**
 * The whole app state lives in ONE zustand store, saved to the phone with AsyncStorage.
 * There is no server — everything works offline.
 *
 * Reading:   const oranges = useGameStore((s) => s.oranges);
 * Writing:   useGameStore.getState().toggleHabit(id, day)  (or pick the action with a selector)
 *
 * Tip: always select the *smallest* piece of state you need — components only
 * re-render when their selected value changes. That keeps the app smooth.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { rollNewFriend } from '@/data/friends';
import { starterHabits } from '@/data/habitPresets';
import { getItem } from '@/data/items';
import { type DayKey, todayKey } from '@/lib/dates';
import { FRIEND_DROP_CHANCE, HABIT_REWARD, focusReward, levelInfo } from '@/lib/progress';
import type { ActiveSession, FocusMode, FocusSession, Habit, PlacedItem, SessionReward } from './types';

const makeId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;

type GameState = {
  // Profile
  hasOnboarded: boolean;
  capyName: string;

  // Economy
  oranges: number;
  xp: number;

  // Habits: completions[day] = list of habit ids done that day
  habits: Habit[];
  completions: Record<DayKey, string[]>;

  // Focus
  activeSession: ActiveSession | null;
  sessions: FocusSession[];
  lastReward: SessionReward | null;

  // Island
  inventory: Record<string, number>; // itemId → how many bought
  placed: PlacedItem[];

  // Friends: friendId → day unlocked
  friends: Record<string, DayKey>;
};

type GameActions = {
  completeOnboarding: () => void;
  setCapyName: (name: string) => void;
  resetProgress: () => void;

  addHabit: (habit: Omit<Habit, 'id' | 'createdOn'>) => void;
  deleteHabit: (id: string) => void;
  /** Check/uncheck a habit for a day. Returns true if it is now done. */
  toggleHabit: (habitId: string, day?: DayKey) => boolean;

  startSession: (options: { intention: string; mode: FocusMode; minutes: number; hardcore: boolean }) => void;
  pauseSession: () => void;
  resumeSession: () => void;
  /** Finish successfully → rewards. Returns the reward (also saved as lastReward). */
  finishSession: () => SessionReward | null;
  /** Quit early → no rewards. */
  giveUpSession: () => void;
  addSessionNote: (sessionId: string, note: string) => void;

  buyItem: (itemId: string) => { ok: true } | { ok: false; reason: string };
  placeItem: (itemId: string) => void;
  moveItem: (uid: string, x: number, y: number) => void;
  flipItem: (uid: string) => void;
  storeItem: (uid: string) => void;
};

const initialState = (): GameState => ({
  hasOnboarded: false,
  capyName: 'Mochi',
  oranges: 100, // a little starting gift so the shop isn't locked on day one
  xp: 0,
  habits: starterHabits(todayKey()),
  completions: {},
  activeSession: null,
  sessions: [],
  lastReward: null,
  inventory: {},
  placed: [],
  friends: {},
});

/** Seconds of real focus so far (excludes paused time). Works even after the app was closed. */
export function elapsedSeconds(session: ActiveSession, now = Date.now()): number {
  const end = session.pausedAt ?? now;
  return Math.max(0, (end - session.startedAt - session.pausedTotalMs) / 1000);
}

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState(),

      // ───────────── Profile ─────────────
      completeOnboarding: () => set({ hasOnboarded: true }),
      setCapyName: (name) => set({ capyName: name.trim() || 'Mochi' }),
      resetProgress: () => set({ ...initialState(), hasOnboarded: true }),

      // ───────────── Habits ─────────────
      addHabit: (habit) =>
        set((s) => ({ habits: [...s.habits, { ...habit, id: makeId(), createdOn: todayKey() }] })),

      deleteHabit: (id) =>
        set((s) => ({
          habits: s.habits.filter((h) => h.id !== id),
          // also forget its check-ins so stats stay correct
          completions: Object.fromEntries(
            Object.entries(s.completions).map(([day, ids]) => [day, ids.filter((x) => x !== id)]),
          ),
        })),

      toggleHabit: (habitId, day = todayKey()) => {
        const doneIds = get().completions[day] ?? [];
        const wasDone = doneIds.includes(habitId);
        const sign = wasDone ? -1 : 1;

        set((s) => ({
          completions: {
            ...s.completions,
            [day]: wasDone ? doneIds.filter((id) => id !== habitId) : [...doneIds, habitId],
          },
          // un-checking takes the reward back (never below zero)
          oranges: Math.max(0, s.oranges + sign * HABIT_REWARD.oranges),
          xp: Math.max(0, s.xp + sign * HABIT_REWARD.xp),
        }));
        return !wasDone;
      },

      // ───────────── Focus ─────────────
      startSession: ({ intention, mode, minutes, hardcore }) =>
        set({
          activeSession: {
            intention: intention.trim() || 'Deep focus',
            mode,
            plannedSeconds: mode === 'timer' ? minutes * 60 : 0,
            hardcore,
            startedAt: Date.now(),
            pausedAt: null,
            pausedTotalMs: 0,
          },
        }),

      pauseSession: () =>
        set((s) =>
          s.activeSession && !s.activeSession.pausedAt
            ? { activeSession: { ...s.activeSession, pausedAt: Date.now() } }
            : s,
        ),

      resumeSession: () =>
        set((s) => {
          const a = s.activeSession;
          if (!a?.pausedAt) return s;
          return {
            activeSession: { ...a, pausedAt: null, pausedTotalMs: a.pausedTotalMs + (Date.now() - a.pausedAt) },
          };
        }),

      finishSession: () => {
        const { activeSession, friends } = get();
        if (!activeSession) return null;

        const seconds =
          activeSession.mode === 'timer' ? activeSession.plannedSeconds : elapsedSeconds(activeSession);
        const minutes = Math.max(1, Math.round(seconds / 60));
        const { oranges, xp } = focusReward(minutes, activeSession.hardcore);

        // Maybe a new capybara friend shows up 🎉
        const friend = Math.random() < FRIEND_DROP_CHANCE ? rollNewFriend(Object.keys(friends)) : null;

        const session: FocusSession = {
          id: makeId(),
          day: todayKey(),
          intention: activeSession.intention,
          minutes,
          completed: true,
          hardcore: activeSession.hardcore,
        };
        const reward: SessionReward = { sessionId: session.id, minutes, oranges, xp, newFriendId: friend?.id ?? null };

        set((s) => ({
          activeSession: null,
          sessions: [...s.sessions, session],
          oranges: s.oranges + oranges,
          xp: s.xp + xp,
          friends: friend ? { ...s.friends, [friend.id]: todayKey() } : s.friends,
          lastReward: reward,
        }));
        return reward;
      },

      giveUpSession: () => {
        const a = get().activeSession;
        if (!a) return;
        const session: FocusSession = {
          id: makeId(),
          day: todayKey(),
          intention: a.intention,
          minutes: Math.floor(elapsedSeconds(a) / 60),
          completed: false,
          hardcore: a.hardcore,
        };
        set((s) => ({ activeSession: null, sessions: [...s.sessions, session] }));
      },

      addSessionNote: (sessionId, note) =>
        set((s) => ({ sessions: s.sessions.map((x) => (x.id === sessionId ? { ...x, note } : x)) })),

      // ───────────── Shop & island ─────────────
      buyItem: (itemId) => {
        const item = getItem(itemId);
        const { oranges, xp } = get();
        if (!item) return { ok: false, reason: 'Item not found' };
        if (levelInfo(xp).level < item.minLevel) return { ok: false, reason: `Reach level ${item.minLevel} first` };
        if (oranges < item.price) return { ok: false, reason: `You need ${item.price - oranges} more oranges` };

        set((s) => ({
          oranges: s.oranges - item.price,
          inventory: { ...s.inventory, [itemId]: (s.inventory[itemId] ?? 0) + 1 },
        }));
        return { ok: true };
      },

      placeItem: (itemId) => {
        const owned = get().inventory[itemId] ?? 0;
        const used = get().placed.filter((p) => p.itemId === itemId).length;
        if (used >= owned) return;
        // drop it near the middle with a little random offset so items don't stack perfectly
        const jitter = () => (Math.random() - 0.5) * 0.12;
        set((s) => ({
          placed: [...s.placed, { uid: makeId(), itemId, x: 0.5 + jitter(), y: 0.5 + jitter(), flipped: false }],
        }));
      },

      moveItem: (uid, x, y) =>
        set((s) => ({
          placed: s.placed.map((p) =>
            p.uid === uid ? { ...p, x: Math.min(0.95, Math.max(0.05, x)), y: Math.min(0.95, Math.max(0.05, y)) } : p,
          ),
        })),

      flipItem: (uid) =>
        set((s) => ({ placed: s.placed.map((p) => (p.uid === uid ? { ...p, flipped: !p.flipped } : p)) })),

      storeItem: (uid) => set((s) => ({ placed: s.placed.filter((p) => p.uid !== uid) })),
    }),
    {
      name: 'capy-save-v1', // change this key if the data shape ever changes a lot
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
    },
  ),
);
