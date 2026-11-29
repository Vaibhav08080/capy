/**
 * SESSION COMPLETE — celebration after a finished focus session.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { Card, IconBubble, Pill } from '@/components/ui';
import { getFriend, RARITY_LABEL } from '@/data/friends';
import { images } from '@/data/images';
import { useStreaks } from '@/store/selectors';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, fonts, radius, space } from '@/theme';

export default function RewardScreen() {
  const insets = useSafeAreaInsets();
  const reward = useGameStore((s) => s.lastReward);
  const capyName = useGameStore((s) => s.capyName);
  const addSessionNote = useGameStore((s) => s.addSessionNote);
  const streaks = useStreaks();
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, []);

  const goHome = () => {
    if (note.trim() && reward) {
      addSessionNote(reward.sessionId, note.trim());
      showToast('📝 Reflection saved');
    }
    router.dismissTo('/');
  };

  if (!reward) {
    return (
      <View style={[styles.root, { justifyContent: 'center', padding: space.lg }]}>
        <PushButton label="Back to island" onPress={() => router.dismissTo('/')} />
      </View>
    );
  }

  const friend = reward.newFriendId ? getFriend(reward.newFriendId) : undefined;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ padding: space.margin, paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + space.xl }}
    >
      <Animated.View entering={ZoomIn.springify().damping(12)} style={styles.banner}>
        <AppText variant="labelLg" color={colors.white}>
          🎉 SESSION COMPLETE! ✨
        </AppText>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100)}>
        <AppText style={styles.title}>Focus Bloom{'\n'}Complete!</AppText>
        <AppText variant="bodyLg" color={colors.textMuted} center>
          {capyName} is beaming with pride! You powered through {reward.minutes} minutes of deep focus.
        </AppText>
      </Animated.View>

      <Animated.View entering={ZoomIn.delay(250).springify().damping(10)} style={styles.artCard}>
        <Image source={images.capyHappy} style={styles.art} contentFit="cover" />
        <View style={styles.speech}>
          <AppText variant="labelMd">You were so focused today! 💖</AppText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400)} style={styles.stats}>
        <Stat emoji="🍊" value={`+${reward.oranges}`} label="ORANGES" />
        <Stat emoji="⭐" value={`+${reward.xp}`} label="XP GAINED" />
        <Stat emoji="🔥" value={`${streaks.current}`} label="DAY STREAK" />
      </Animated.View>

      {friend && (
        <Animated.View entering={FadeInDown.delay(550)}>
          <Card style={styles.friendCard}>
            <View style={styles.friendHeader}>
              <AppText variant="labelMd" color={colors.tealDark}>
                ✨ {RARITY_LABEL[friend.rarity].toUpperCase()} DISCOVERY!
              </AppText>
              <Pill label="NEW VISITOR" bg={colors.tealDark} color={colors.white} />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
              <Image source={friend.image} style={styles.friendImage} contentFit="cover" />
              <View style={{ flex: 1 }}>
                <AppText variant="headlineMd">{friend.name}</AppText>
                <AppText variant="bodySm" color={colors.textMuted}>
                  {friend.description}
                </AppText>
              </View>
            </View>
          </Card>
        </Animated.View>
      )}

      <View style={{ gap: 12, marginTop: space.lg }}>
        <PushButton label="Collect & Return to Island 🍊" variant="brown" height={58} onPress={goHome} />
        {noteOpen ? (
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="What did you get done? How did it feel?"
            placeholderTextColor={colors.textSoft}
            style={styles.noteInput}
            multiline
            autoFocus
          />
        ) : (
          <Pressable style={styles.noteButton} onPress={() => setNoteOpen(true)}>
            <MaterialCommunityIcons name="note-edit-outline" size={18} color={colors.text} />
            <AppText variant="labelLg">Add Reflection Note</AppText>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

function Stat({ emoji, value, label }: { emoji: string; value: string; label: string }) {
  return (
    <Card style={styles.stat}>
      <IconBubble emoji={emoji} bg={colors.orangeSoft} size={44} />
      <AppText variant="headlineMd" numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </AppText>
      <AppText variant="labelSm" color={colors.textMuted}>
        {label}
      </AppText>
    </Card>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  banner: {
    alignSelf: 'center',
    backgroundColor: colors.brownDark,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderBottomWidth: 3,
    borderBottomColor: colors.brownDeep,
  },
  title: { fontFamily: fonts.black, fontSize: 38, lineHeight: 46, color: colors.text, textAlign: 'center', marginVertical: space.md },
  artCard: { marginVertical: space.lg, borderRadius: radius.xl, overflow: 'hidden', backgroundColor: colors.white, ...cardShadow },
  art: { width: '100%', aspectRatio: 1.2 },
  speech: {
    position: 'absolute',
    top: 14,
    alignSelf: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radius.full,
    ...cardShadow,
  },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, alignItems: 'center', gap: 4, padding: 14 },
  friendCard: { marginTop: space.lg, gap: 12, borderTopWidth: 4, borderTopColor: colors.teal },
  friendHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  friendImage: { width: 76, height: 76, borderRadius: 38 },
  noteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 52,
    borderRadius: radius.full,
    backgroundColor: colors.creamMid,
  },
  noteInput: {
    minHeight: 90,
    borderRadius: radius.md,
    backgroundColor: colors.creamLow,
    padding: 14,
    fontFamily: fonts.semibold,
    fontSize: 15,
    color: colors.text,
    textAlignVertical: 'top',
  },
});
