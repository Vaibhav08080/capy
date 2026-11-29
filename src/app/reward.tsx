/**
 * SESSION COMPLETE — Mochi celebrates, oranges fly into your counter.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { BackHandler, KeyboardAvoidingView, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { flyOranges } from '@/components/fx/rewardFx';
import { MiniOnsen } from '@/components/island/MiniOnsen';
import { OrangeCounter } from '@/components/OrangeCounter';
import { PushButton } from '@/components/PushButton';
import { feedback } from '@/lib/feedback';
import { mochiReact } from '@/store/mochiBus';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

export default function RewardScreen() {
  const insets = useSafeAreaInsets();
  const reward = useGameStore((s) => s.lastReward);
  const breaks = useGameStore((s) => s.breaks);
  const breakMinutes = useGameStore((s) => s.breakMinutes);
  const intention = useGameStore((s) => s.sessions.find((x) => x.id === s.lastReward?.sessionId)?.intention?.trim());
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
    <KeyboardAvoidingView behavior="padding" style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + space.lg }]}>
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
          <View style={{ alignItems: 'center', justifyContent: 'center', width: 230, height: 200 }}>
            <View style={{ position: 'absolute', width: 210, height: 210, borderRadius: 105, backgroundColor: colors.tealSoft }} />
            <MiniOnsen mood="happy" />
          </View>
        </View>
        <Animated.View entering={FadeInDown.delay(200)} style={{ alignItems: 'center' }}>
          <AppText style={styles.title}>{reward.minutes} minutes. I didn't move once.</AppText>
          <AppText color={colors.textMuted} center style={{ maxWidth: 300 }}>
            {intention ? `${intention}, done. That was real, quiet work.` : reward.minutes >= 50 ? 'The steam went all the way up. Birds noticed.' : 'That was real, quiet work. The water noticed.'}
          </AppText>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(350)} style={styles.chips}>
          <Stat value={`+${reward.oranges}`} label="oranges" />
          <Stat value={`+${reward.xp}`} label="warmth" />
          {reward.leveledUpTo && <Stat value={`Lv ${reward.leveledUpTo}`} label="new title!" highlight />}
        </Animated.View>
        {reward.newFriendId && (
          <Animated.View entering={FadeInDown.delay(500)}>
            <AppText variant="label" color={colors.orangeText}>
              Someone's watching from the water…
            </AppText>
          </Animated.View>
        )}
      </View>

      {noteOpen ? (
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="What did you work on? I'll remember."
          placeholderTextColor={colors.textSoft}
          style={styles.note}
          autoFocus
          maxLength={120}
        />
      ) : (
        <Pressable onPress={() => setNoteOpen(true)} style={styles.noteLink} accessibilityRole="button">
          <AppText variant="label" color={colors.textMuted}>
            Tell {capyName} what you did
          </AppText>
        </Pressable>
      )}
      <PushButton label={reward.newFriendId ? 'Meet the visitor' : 'Back to the spring'} onPress={next} />
      {breaks && !reward.newFriendId && (
        <PushButton
          label={`Take a ${breakMinutes}-minute break`}
          icon="coffee-outline"
          variant="cream"
          style={{ marginTop: space.sm }}
          onPress={() => {
            if (note.trim()) useGameStore.getState().addSessionNote(reward.sessionId, note.trim());
            router.replace('/break');
          }}
        />
      )}
    </KeyboardAvoidingView>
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
  title: { fontFamily: fonts.roundBold, fontSize: 28, lineHeight: 36, color: colors.text, textAlign: 'center' },
  chips: { flexDirection: 'row', gap: space.sm },
  stat: { alignItems: 'center', minWidth: 88, paddingVertical: 10, paddingHorizontal: 14, borderRadius: radius.md, backgroundColor: colors.cream },
  noteLink: { alignItems: 'center', paddingVertical: 14 },
  note: { height: 52, borderRadius: radius.full, backgroundColor: colors.cream, paddingHorizontal: 18, fontFamily: fonts.semibold, fontSize: 15, color: colors.text, marginBottom: space.md },
});
