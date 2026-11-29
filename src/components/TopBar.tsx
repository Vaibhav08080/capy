/**
 * Top of every main screen: Mochi avatar (opens Journey) · optional title · running-session pill · 🍊.
 * That's all — nothing else competes for attention up here.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { formatClock } from '@/lib/dates';
import { useLevel } from '@/store/selectors';
import { elapsedSeconds, useGameStore } from '@/store/useGameStore';
import { colors, radius } from '@/theme';
import { AppText } from './AppText';
import { Mochi } from './mochi/Mochi';
import { OrangeCounter } from './OrangeCounter';

export function TopBar({ title, light }: { title?: string; light?: boolean }) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open your journey"
        onPress={() => router.push('/journey')}
        style={[styles.avatar, light && { backgroundColor: 'rgba(255,251,243,0.9)' }]}
      >
        <View style={{ marginTop: -4 }}>
          <Mochi size={68} still showOrange={false} />
        </View>
      </Pressable>
      {title ? (
        <AppText variant="title" style={{ flex: 1, marginLeft: 12 }}>
          {title}
        </AppText>
      ) : (
        <View style={{ flex: 1 }} />
      )}
      <SessionPill />
      <LevelPill light={light} />
      <OrangeCounter />
    </View>
  );
}

/** Your level + a thin bar to the next one. Everyone has their own level. */
function LevelPill({ light }: { light?: boolean }) {
  const { level, progress } = useLevel();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Level ${level}`} onPress={() => router.push('/journey')} style={[styles.level, light && { backgroundColor: 'rgba(255,251,243,0.92)' }]}>
      <AppText variant="label" style={{ fontVariant: ['tabular-nums'] }}>
        Lv {level}
      </AppText>
      <View style={styles.levelTrack}>
        <View style={[styles.levelFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
    </Pressable>
  );
}

/** Shows a running focus session from any screen. */
function SessionPill() {
  const session = useGameStore((s) => s.activeSession);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!session || session.pausedAt) return;
    const id = setInterval(() => tick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [session]);
  if (!session) return null;
  const e = elapsedSeconds(session);
  const shown = session.mode === 'timer' ? Math.max(0, session.plannedSeconds - e) : e;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Return to focus session" onPress={() => router.push('/session')} style={styles.session}>
      <MaterialCommunityIcons name={session.pausedAt ? 'pause' : 'timer-sand'} size={16} color={colors.white} />
      <AppText variant="label" color={colors.white} style={{ fontVariant: ['tabular-nums'] }}>
        {formatClock(shown)}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 56 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.creamMid, overflow: 'hidden', alignItems: 'center' },
  level: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 36, paddingHorizontal: 10, borderRadius: radius.full, backgroundColor: colors.creamMid },
  levelTrack: { width: 30, height: 5, borderRadius: 3, backgroundColor: colors.sandDeep, overflow: 'hidden' },
  levelFill: { height: 5, borderRadius: 3, backgroundColor: colors.orange },
  session: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, paddingHorizontal: 12, borderRadius: radius.full, backgroundColor: colors.tealDark },
});
