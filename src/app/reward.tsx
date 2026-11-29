/**
 * SESSION COMPLETE — Mochi celebrates, oranges fly into your counter.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { BackHandler, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { flyOranges } from '@/components/fx/rewardFx';
import { Mochi } from '@/components/mochi/Mochi';
import { OrangeCounter } from '@/components/OrangeCounter';
import { PushButton } from '@/components/PushButton';
import { feedback } from '@/lib/feedback';
import { mochiReact } from '@/store/mochiBus';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

export default function RewardScreen() {
  const insets = useSafeAreaInsets();
  const reward = useGameStore((s) => s.lastReward);
  const capyName = useGameStore((s) => s.capyName);
  const firstFocus = useGameStore((s) => !s.firsts.firstFocus);
  const [note, setNote] = useState('');
  const [noteOpen, setNoteOpen] = useState(false);
  const mochiRef = useRef<ComponentRef<typeof View>>(null);
  // the counter starts at the old balance; the flying oranges bring it up
  const [startFrom] = useState(() => useGameStore.getState().oranges - (reward?.oranges ?? 0));

  useEffect(() => {
    feedback.success();
    const t1 = setTimeout(() => mochiReact('excited'), 250);
    const t2 = setTimeout(() => {
      mochiRef.current?.measureInWindow((x: number, y: number, w: number, h: number) => flyOranges({ x: x + w / 2, y: y + h / 3 }, reward?.oranges ?? 0));
    }, 700);
    if (firstFocus) useGameStore.getState().markFirst('firstFocus');
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const next = () => {
    if (note.trim() && reward) useGameStore.getState().addSessionNote(reward.sessionId, note.trim());
    if (reward?.newFriendId) router.replace('/friend-reveal');
    else router.dismissTo('/');
  };

  // Android back = continue (never lose the reward screen state)
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      next();
      return true;
    });
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note]);

  if (!reward) {
    return (
      <View style={[styles.root, { justifyContent: 'center', padding: space.margin }]}>
        <PushButton label="Back to the island" onPress={() => router.dismissTo('/')} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + space.lg }]}>
      <View style={styles.top}>
        <OrangeCounter startFrom={startFrom} />
      </View>

      <View style={styles.center}>
        {firstFocus && (
          <Animated.View entering={ZoomIn.delay(150)} style={styles.badge}>
            <AppText variant="caption" color={colors.white}>
              YOUR FIRST FOCUS
            </AppText>
          </Animated.View>
        )}
        <View ref={mochiRef} collapsable={false}>
          <Mochi size={190} mood="happy" listen pettable />
        </View>
        <Animated.View entering={FadeInDown.delay(200)} style={{ alignItems: 'center' }}>
          <AppText style={styles.title}>{reward.minutes} minutes done!</AppText>
          <AppText color={colors.textMuted} center>
            {capyName} is beaming. That was real, quiet work.
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(350)} style={styles.chips}>
          <Stat value={`+${reward.oranges}`} label="oranges" />
          <Stat value={`+${reward.xp}`} label="XP" />
          {reward.leveledUpTo && <Stat value={`Lv ${reward.leveledUpTo}`} label="level up!" highlight />}
        </Animated.View>
        {reward.newFriendId && (
          <Animated.View entering={FadeInDown.delay(500)}>
            <AppText variant="label" color={colors.orangeText}>
              Someone is peeking at your island…
            </AppText>
          </Animated.View>
        )}
      </View>

      {noteOpen ? (
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="One line: what did you get done?"
          placeholderTextColor={colors.textSoft}
          style={styles.note}
          autoFocus
          maxLength={120}
        />
      ) : (
        <Pressable onPress={() => setNoteOpen(true)} style={styles.noteLink} accessibilityRole="button">
          <AppText variant="label" color={colors.textMuted}>
            Add a note (optional)
          </AppText>
        </Pressable>
      )}
      <PushButton label={reward.newFriendId ? 'Meet the visitor' : 'Continue'} onPress={next} />
    </View>
  );
}

function Stat({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <View style={[styles.stat, highlight && { backgroundColor: colors.orangeSoft }]}>
      <AppText variant="headline">{value}</AppText>
      <AppText variant="caption" color={colors.textMuted}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: space.margin },
  top: { height: 56, alignItems: 'flex-end', justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md },
  badge: { backgroundColor: colors.orange, paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.full },
  title: { fontFamily: fonts.black, fontSize: 30, lineHeight: 38, color: colors.text, textAlign: 'center' },
  chips: { flexDirection: 'row', gap: space.sm },
  stat: { alignItems: 'center', minWidth: 88, paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: colors.cream },
  noteLink: { alignItems: 'center', paddingVertical: 14 },
  note: { height: 52, borderRadius: radius.full, backgroundColor: colors.cream, paddingHorizontal: 18, fontFamily: fonts.semibold, fontSize: 15, color: colors.text, marginBottom: space.md },
});
