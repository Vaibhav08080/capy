/**
 * Runs in the background when Android asks the widget to draw (added, periodic update, tap).
 * Reads the saved game straight from storage — the app doesn't need to be open.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { WidgetTaskHandlerProps } from 'react-native-android-widget';

import { todayKey } from '@/lib/dates';
import { activeDaySet, currentStreak, isHabitOpen } from '@/lib/progress';
import type { Habit } from '@/store/types';
import { CapyWidget, type WidgetData } from './CapyWidget';

export const WIDGET_NAME = 'CapyToday';

export async function readWidgetData(): Promise<WidgetData | null> {
  try {
    const raw = await AsyncStorage.getItem('capy-save-v1');
    if (!raw) return null;
    const s = JSON.parse(raw)?.state;
    if (!s?.hasOnboarded) return null;
    const today = todayKey();
    const habits: Habit[] = s.habits ?? [];
    const completions = s.completions ?? {};
    const skips: string[] = s.skips?.[today] ?? [];
    const open = habits.filter((h) => isHabitOpen(h, today, completions) && !skips.includes(h.id));
    const doneIds: string[] = completions[today] ?? [];
    const done = open.filter((h) => doneIds.includes(h.id)).length;
    const focusDays = (s.sessions ?? []).filter((x: { completed: boolean }) => x.completed).map((x: { day: string }) => x.day);
    const streak = currentStreak(activeDaySet(completions, focusDays, s.frozenDays ?? []));
    return { name: s.capyName ?? 'Mochi', done, total: open.length, streak, next: open.find((h) => !doneIds.includes(h.id))?.name, oranges: s.oranges ?? 0 };
  } catch {
    return null;
  }
}

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  if (props.widgetAction === 'WIDGET_DELETED') return;
  const data = await readWidgetData();
  props.renderWidget({ light: <CapyWidget data={data} />, dark: <CapyWidget data={data} dark /> });
}
