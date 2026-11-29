/**
 * <Heatmap> — a GitHub-style calendar: one column per week, one square per day (Mon on top).
 * `level(day)` returns 0..1 (0 = nothing, 1 = full colour). Today has a ring.
 */
import { memo, useMemo } from 'react';
import { View } from 'react-native';

import { addDays, monthName, fromDayKey, todayKey, weekdayIndex, type DayKey } from '@/lib/dates';
import { colors } from '@/theme';
import { AppText } from './AppText';

export const Heatmap = memo(function Heatmap({
  level,
  weeks = 17,
  color = colors.green,
  cell = 14,
  gap = 3,
}: {
  level: (day: DayKey) => number;
  weeks?: number;
  color?: string;
  cell?: number;
  gap?: number;
}) {
  const today = todayKey();
  const columns = useMemo(() => {
    // the last column ends with the current week (Mon..Sun)
    const thisMonday = addDays(today, -weekdayIndex(today));
    return Array.from({ length: weeks }, (_, w) => {
      const monday = addDays(thisMonday, (w - (weeks - 1)) * 7);
      return Array.from({ length: 7 }, (_, d) => addDays(monday, d));
    });
  }, [today, weeks]);

  return (
    <View>
      <View style={{ flexDirection: 'row', gap, marginBottom: 4 }}>
        {columns.map((col, i) => {
          const first = col[0];
          const showMonth = i === 0 || fromDayKey(first).getMonth() !== fromDayKey(columns[i - 1][0]).getMonth();
          return (
            <View key={first} style={{ width: cell }}>
              {showMonth && (
                <AppText variant="caption" color={colors.textSoft} style={{ fontSize: 9, lineHeight: 11, width: 40 }}>
                  {monthName(fromDayKey(first)).slice(0, 3)}
                </AppText>
              )}
            </View>
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap }}>
        {columns.map((col) => (
          <View key={col[0]} style={{ gap }}>
            {col.map((day) => {
              const future = day > today;
              const v = future ? 0 : Math.max(0, Math.min(1, level(day)));
              return (
                <View
                  key={day}
                  style={{
                    width: cell,
                    height: cell,
                    borderRadius: 3,
                    backgroundColor: v > 0 ? color : future ? 'transparent' : colors.creamMid,
                    opacity: v > 0 ? 0.3 + v * 0.7 : 1,
                    borderWidth: day === today ? 1.5 : 0,
                    borderColor: colors.brownDark,
                  }}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
});
