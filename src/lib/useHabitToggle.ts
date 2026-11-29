/**
 * Checking a habit is THE core moment, so all its feedback lives here:
 * oranges fly to the counter, Mochi reacts, haptics, and the rare celebrations.
 */
import { useCallback } from 'react';

import { celebrate, flyOranges } from '@/components/fx/rewardFx';
import { showToast } from '@/components/Toast';
import { mochiReact } from '@/store/mochiBus';
import type { Habit } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { useToday } from '@/store/clock';
import { type DayKey } from './dates';
import { ALL_DONE_BONUS, BACKFILL_DAYS, levelInfo } from './progress';
import { feedback } from './feedback';
import { playSound } from './sound';

export function useHabitToggle(dayArg?: DayKey) {
  const today = useToday();
  const day = dayArg ?? today;
  return useCallback(
    (habit: Habit, point: { x: number; y: number }) => {
      const store = useGameStore.getState();
      const result = store.toggleHabit(habit.id, day);
      if (!result) {
        showToast(`That day's floated too far. I can only reach back ${BACKFILL_DAYS} days.`);
        return;
      }
      if (!result.done) {
        feedback.soft();
        playSound('pop');
        return;
      }

      feedback.success();
      playSound(result.leveledUpTo ? 'levelup' : result.allDoneBonus ? 'chime' : 'plok');
      mochiReact(result.allDoneBonus ? 'proud' : 'happy');
      if (result.oranges > 0) flyOranges(point, result.oranges);
      else showToast('Patched up. Oranges only wash up for today, though.');

      const firsts = store.firsts;
      if (!firsts.firstHabit) {
        store.markFirst('firstHabit');
        celebrate({ badge: 'FIRST ONE', title: 'The water moved!', subtitle: 'Did you feel that? It got warmer. Do that again sometime.' });
      } else if (result.leveledUpTo) {
        celebrate({ badge: `LEVEL ${result.leveledUpTo}`, title: `You're a ${levelInfo(useGameStore.getState().xp).title} now`, subtitle: 'New things might wash up in the shop.' });
      } else if (result.allDoneBonus) {
        showToast(`All done. ${ALL_DONE_BONUS} oranges washed up at once. That's a lot of oranges.`);
      }
    },
    [day],
  );
}
