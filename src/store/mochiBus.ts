/**
 * A tiny "event bus" so any screen can make Mochi react:
 *   mochiReact('happy')   ← after a habit check
 *   mochiReact('excited') ← level up, new friend
 * Every <Mochi listen /> on screen plays the reaction. Not persisted.
 */
import { create } from 'zustand';

export type Reaction = 'happy' | 'excited' | 'loved' | 'sad' | 'surprised' | 'proud';

type Bus = { reaction: Reaction | null; id: number };

export const useMochiBus = create<Bus>(() => ({ reaction: null, id: 0 }));

export function mochiReact(reaction: Reaction) {
  useMochiBus.setState((s) => ({ reaction, id: s.id + 1 }));
}
