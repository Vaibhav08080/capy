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
import { ALL_DONE_BONUS, BACKFILL_DAYS } from './progress';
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
        showToast(`You can fix up to ${BACKFILL_DAYS} days back`);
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
      else showToast('Fixed! (+XP, oranges are for today only)');

      const firsts = store.firsts;
      if (!firsts.firstHabit) {
        store.markFirst('firstHabit');
        celebrate({ badge: 'FIRST RITUAL', title: 'Your first ritual!', subtitle: `${store.capyName} is so proud of you.` });
      } else if (result.leveledUpTo) {
        celebrate({ badge: `LEVEL ${result.leveledUpTo}`, title: 'Level up!', subtitle: 'New decorations may be unlocked.' });
      } else if (result.allDoneBonus) {
        showToast(`All done today! +${ALL_DONE_BONUS} bonus oranges`);
      }
    },
    [day],
  );
}
