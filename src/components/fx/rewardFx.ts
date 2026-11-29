/**
 * Reward effects state: flying oranges and celebration overlays.
 *
 *   flyOranges({ x, y }, 5)      → oranges arc from the tap to the 🍊 counter, which pops
 *   celebrate({ title, … })      → a short full-screen moment (level up, first win)
 */
import { create } from 'zustand';

import { playSound } from '@/lib/sound';

type Point = { x: number; y: number };
export type Flight = { id: number; from: Point; count: number };
export type Celebration = { id: number; title: string; subtitle?: string; badge?: string };

type FxState = {
  counter: Point | null;
  flights: Flight[];
  landedId: number; // increments when a flight lands → the counter updates + pops
  celebration: Celebration | null;
};

export const useFx = create<FxState>(() => ({ counter: null, flights: [], landedId: 0, celebration: null }));

let nextId = 1;

export function setCounterPosition(p: Point) {
  useFx.setState({ counter: p });
}

export function flyOranges(from: Point | null, amount: number) {
  if (amount <= 0 || !from || !useFx.getState().counter) {
    useFx.setState((s) => ({ landedId: s.landedId + 1 }));
    return;
  }
  const count = Math.min(6, Math.max(3, Math.round(amount / 5)));
  useFx.setState((s) => ({ flights: [...s.flights, { id: nextId++, from, count }] }));
}

export function landFlight(id: number) {
  playSound('pop');
  useFx.setState((s) => ({ flights: s.flights.filter((f) => f.id !== id), landedId: s.landedId + 1 }));
}

export function celebrate(c: Omit<Celebration, 'id'>) {
  useFx.setState({ celebration: { ...c, id: nextId++ } });
}

export function dismissCelebration() {
  useFx.setState({ celebration: null });
}
