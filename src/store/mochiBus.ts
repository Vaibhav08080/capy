/**
 * A tiny "event bus" so any screen can talk to Mochi:
 *   mochiReact('happy')     ← after a habit check
 *   mochiLook(-0.8)         ← you tapped the left side of the island, he looks there
 * Every <Mochi listen /> on screen responds. Not persisted.
 */
import { create } from 'zustand';

export type Reaction = 'happy' | 'excited' | 'loved' | 'sad' | 'surprised' | 'proud';

type Bus = { reaction: Reaction | null; id: number; look: number; lookId: number };

export const useMochiBus = create<Bus>(() => ({ reaction: null, id: 0, look: 0, lookId: 0 }));

export function mochiReact(reaction: Reaction) {
  useMochiBus.setState((s) => ({ reaction, id: s.id + 1 }));
}

/** -1 = far left, 0 = straight ahead, 1 = far right */
export function mochiLook(x: number) {
  if (!Number.isFinite(x)) return; // e.g. web taps without a location
  useMochiBus.setState((s) => ({ look: Math.max(-1, Math.min(1, x)), lookId: s.lookId + 1 }));
}
