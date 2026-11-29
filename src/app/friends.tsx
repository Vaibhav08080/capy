/**
 * FRIENDS — "Capybara Club" collection. Locked friends show as "???" with a hint.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Card, Chip, IconBubble, IconButton, Pill, ProgressBar } from '@/components/ui';
import { FRIENDS, RARITY_LABEL, type Friend, type Rarity } from '@/data/friends';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, radius, space } from '@/theme';

const RARITY_COLOR: Record<Rarity, string> = {
  common: colors.common,
  rare: colors.rare,
  epic: colors.epic,
  legendary: colors.legendary,
};

type Filter = 'all' | Rarity;

export default function FriendsScreen() {
  const insets = useSafeAreaInsets();
  const owned = useGameStore((s) => s.friends);
  const [filter, setFilter] = useState<Filter>('all');

  const ownedCount = Object.keys(owned).length;
  const list = useMemo(() => FRIENDS.filter((f) => filter === 'all' || f.rarity === filter), [filter]);
  const countOf = (r: Rarity) => FRIENDS.filter((f) => f.rarity === r).length;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ padding: space.margin, paddingTop: insets.top + space.sm, paddingBottom: insets.bottom + space.xl }}
    >
      <View style={styles.header}>
        <IconButton icon="arrow-left" onPress={() => router.back()} />
        <View style={{ flex: 1 }}>
          <AppText variant="labelSm" color={colors.brownDark}>
            🐾 SANCTUARY LOGBOOK
          </AppText>
          <AppText variant="headlineLg">Capybara Club</AppText>
        </View>
        <Pill label={`✨ ${Math.round((ownedCount / FRIENDS.length) * 100)}% found`} bg={colors.orangeSoft} color={colors.brownDark} />
      </View>

      <Card style={{ gap: 10 }}>
        <AppText variant="headlineMd">
          <AppText variant="displayLg">{ownedCount}</AppText> / {FRIENDS.length} friends found
        </AppText>
        <ProgressBar value={ownedCount / FRIENDS.length} color={colors.orange} />
        <View style={styles.tip}>
          <AppText style={{ fontSize: 18, lineHeight: 24 }}>🎁</AppText>
          <AppText variant="bodySm" color={colors.textMuted} style={{ flex: 1 }}>
            Every finished focus session has a 15% chance to attract a new friend. Rarer friends are shyer!
          </AppText>
        </View>
      </Card>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingVertical: space.md }}>
        <Chip label={`All (${FRIENDS.length})`} active={filter === 'all'} onPress={() => setFilter('all')} />
        {(['common', 'rare', 'epic', 'legendary'] as Rarity[]).map((r) => (
          <Chip key={r} label={`${RARITY_LABEL[r]} (${countOf(r)})`} active={filter === r} onPress={() => setFilter(r)} />
        ))}
      </ScrollView>

      <View style={styles.grid}>
        {list.map((f) => (
          <FriendCard key={f.id} friend={f} unlockedOn={owned[f.id]} />
        ))}
      </View>

      <View style={styles.hint}>
        <IconBubble emoji="🍊" bg={colors.orange} size={44} />
        <View style={{ flex: 1 }}>
          <AppText variant="labelLg" color={colors.brownDark}>
            Capy Keeper Hint
          </AppText>
          <AppText variant="bodySm" color={colors.textMuted}>
            Focus sessions & daily habits attract curious capybaras to bathe in your warm hot springs!
          </AppText>
        </View>
      </View>
    </ScrollView>
  );
}

function FriendCard({ friend, unlockedOn }: { friend: Friend; unlockedOn?: string }) {
  const color = RARITY_COLOR[friend.rarity];
  const unlocked = !!unlockedOn;

  return (
    <View style={[styles.card, { borderColor: unlocked ? color : colors.sandDeep }]}>
      <View style={styles.art}>
        {unlocked ? (
          <Image source={friend.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        ) : (
          <View style={styles.locked}>
            <MaterialCommunityIcons name="lock" size={28} color={color} />
            <AppText variant="headlineMd" color={colors.textSoft}>
              ?
            </AppText>
          </View>
        )}
        <View style={[styles.rarity, { backgroundColor: color }]}>
          <AppText variant="labelSm" color={colors.white}>
            {RARITY_LABEL[friend.rarity].toUpperCase()}
          </AppText>
        </View>
      </View>
      <AppText variant="headlineSm" numberOfLines={1}>
        {unlocked ? friend.name : '???'}
      </AppText>
      {unlocked ? (
        <>
          <Pill label={`✨ ${friend.title}`} bg={colors.creamMid} />
          <AppText variant="labelSm" color={colors.textMuted} style={{ marginTop: 4 }}>
            Found on {unlockedOn}
          </AppText>
        </>
      ) : (
        <AppText variant="bodySm" color={colors.textMuted}>
          Keep focusing to attract this friend
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: space.md },
  tip: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.creamLow, borderRadius: radius.md, padding: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  card: { width: '48.3%', backgroundColor: colors.cream, borderRadius: radius.lg, padding: 10, gap: 4, borderWidth: 2, ...cardShadow },
  art: { aspectRatio: 1.15, borderRadius: radius.md, overflow: 'hidden', backgroundColor: colors.creamMid, marginBottom: 4 },
  locked: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  rarity: { position: 'absolute', top: 6, left: 6, paddingHorizontal: 7, paddingVertical: 2, borderRadius: radius.full },
  hint: { flexDirection: 'row', gap: 12, alignItems: 'center', backgroundColor: colors.creamMid, borderRadius: radius.lg, padding: 14, marginTop: space.lg },
});
