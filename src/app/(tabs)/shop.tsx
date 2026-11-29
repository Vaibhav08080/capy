/**
 * SHOP — "Island Bazaar". Spend oranges on decorations, then place them in Decor mode.
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { memo, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { PushButton } from '@/components/PushButton';
import { Screen } from '@/components/Screen';
import { showToast } from '@/components/Toast';
import { Card, Chip, Pill } from '@/components/ui';
import { images } from '@/data/images';
import { CATEGORY_LABELS, SHOP_ITEMS, type ItemCategory, type ShopItem } from '@/data/items';
import { useLevel } from '@/store/selectors';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, fonts, radius, space } from '@/theme';

type Filter = 'all' | ItemCategory;
type Sort = 'popular' | 'cheap' | 'pricey';
const SORT_LABEL: Record<Sort, string> = { popular: 'Popular', cheap: 'Price ↑', pricey: 'Price ↓' };

export default function ShopScreen() {
  const oranges = useGameStore((s) => s.oranges);
  const inventory = useGameStore((s) => s.inventory);
  const buyItem = useGameStore((s) => s.buyItem);
  const { level } = useLevel();

  const [filter, setFilter] = useState<Filter>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('popular');

  // Recalculate the visible list only when filters change
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SHOP_ITEMS.filter(
      (i) => (filter === 'all' || i.category === filter) && (!q || i.name.toLowerCase().includes(q)),
    );
    if (sort === 'popular') return list.sort((a, b) => b.popularity - a.popularity);
    if (sort === 'cheap') return list.sort((a, b) => a.price - b.price);
    return list.sort((a, b) => b.price - a.price);
  }, [filter, query, sort]);

  const buy = (item: ShopItem) => {
    const result = buyItem(item.id);
    showToast(result.ok ? `${item.emoji} ${item.name} bought! Place it in Decor mode` : result.reason);
  };

  const cycleSort = () => setSort((s) => (s === 'popular' ? 'cheap' : s === 'cheap' ? 'pricey' : 'popular'));

  return (
    <Screen>
      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          <AppText variant="headlineLg">Island Bazaar 🏮</AppText>
          <AppText variant="bodyMd" color={colors.textMuted}>
            Decorate your sanctuary & treat your sleepy Capy!
          </AppText>
        </View>
        <Pill label={`🍊 ${oranges} Oranges`} bg={colors.orangeSoft} color={colors.brownDark} style={{ paddingVertical: 6, paddingHorizontal: 10 }} />
      </View>

      {/* featured banner */}
      <Card style={styles.banner}>
        <Image source={images.bannerLantern} style={styles.bannerImage} contentFit="cover" />
        <View style={styles.bannerOverlay}>
          <Pill label="✨ LIMITED EVENT" bg={colors.white} />
          <View>
            <AppText variant="headlineMd" color={colors.white}>
              New: Lantern Festival Set
            </AppText>
            <AppText variant="bodySm" color={colors.cream}>
              Warm onsen waters, glowing lanterns & sakura winds
            </AppText>
          </View>
        </View>
        <View style={styles.bannerFooter}>
          <AppText variant="labelMd" color={colors.textMuted} style={{ flex: 1 }}>
            🌸 Lanterns, sakura & torii — in the Lights tab
          </AppText>
          <PushButton label="Explore" height={40} style={{ width: 120 }} onPress={() => setFilter('lights')} />
        </View>
      </Card>

      {/* search */}
      <View style={styles.search}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.textSoft} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search furniture, trees, companions…"
          placeholderTextColor={colors.textSoft}
          style={styles.searchInput}
        />
        {query.length > 0 && (
          <Pressable onPress={() => setQuery('')} hitSlop={8}>
            <MaterialCommunityIcons name="close-circle" size={18} color={colors.textSoft} />
          </Pressable>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="All ⭐" active={filter === 'all'} onPress={() => setFilter('all')} />
        {(Object.keys(CATEGORY_LABELS) as ItemCategory[]).map((c) => (
          <Chip key={c} label={CATEGORY_LABELS[c]} active={filter === c} onPress={() => setFilter(c)} />
        ))}
      </ScrollView>

      <View style={styles.listHeader}>
        <AppText variant="labelMd" color={colors.textMuted}>
          SHOWING {items.length} PEACEFUL ITEMS
        </AppText>
        <Pressable onPress={cycleSort} style={styles.sort}>
          <AppText variant="labelMd">Sort: {SORT_LABEL[sort]}</AppText>
          <MaterialCommunityIcons name="chevron-down" size={16} color={colors.text} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {items.map((item) => (
          <ShopCard
            key={item.id}
            item={item}
            owned={inventory[item.id] ?? 0}
            locked={level < item.minLevel}
            affordable={oranges >= item.price}
            onBuy={buy}
          />
        ))}
      </View>

      <Card style={styles.hint}>
        <AppText style={{ fontSize: 28, lineHeight: 34 }}>💡</AppText>
        <View style={{ flex: 1 }}>
          <AppText variant="headlineSm">Need more oranges?</AppText>
          <AppText variant="bodySm" color={colors.textMuted}>
            Finish focus sessions or tick off habits to harvest more 🍊
          </AppText>
        </View>
        <PushButton label="Focus" height={38} style={{ width: 92 }} onPress={() => router.navigate('/focus')} />
      </Card>
    </Screen>
  );
}

type CardProps = { item: ShopItem; owned: number; locked: boolean; affordable: boolean; onBuy: (item: ShopItem) => void };

const ShopCard = memo(function ShopCard({ item, owned, locked, affordable, onBuy }: CardProps) {
  return (
    <View style={[styles.card, locked && { opacity: 0.6 }]}>
      <View style={styles.cardTop}>
        <Pill label={CATEGORY_LABELS[item.category].split(' ')[0]} bg={colors.creamMid} />
        <AppText variant="labelLg" color={colors.brownDark}>
          {item.price} 🍊
        </AppText>
      </View>
      <View style={styles.itemArt}>
        <AppText style={styles.itemEmoji}>{item.emoji}</AppText>
        {locked && (
          <View style={styles.lockOverlay}>
            <MaterialCommunityIcons name="lock" size={22} color={colors.text} />
            <AppText variant="labelMd">Lv. {item.minLevel} Required</AppText>
          </View>
        )}
      </View>
      <AppText variant="headlineSm" numberOfLines={1}>
        {item.name}
      </AppText>
      <AppText variant="bodySm" color={colors.textMuted} numberOfLines={1}>
        {item.description}
      </AppText>
      {owned > 0 && (
        <AppText variant="labelSm" color={colors.greenDark} style={{ marginTop: 4 }}>
          ✓ OWNED ×{owned}
        </AppText>
      )}
      <Pressable
        disabled={locked}
        onPress={() => onBuy(item)}
        style={[styles.buy, locked ? styles.buyLocked : affordable ? styles.buyOn : styles.buyOff]}
      >
        <MaterialCommunityIcons name={locked ? 'lock' : 'cart-plus'} size={16} color={locked ? colors.textSoft : colors.white} />
        <AppText variant="labelLg" color={locked ? colors.textSoft : colors.white}>
          {locked ? 'Locked' : item.category === 'companions' ? 'Adopt' : 'Buy'}
        </AppText>
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: space.sm },
  banner: { marginTop: space.md, padding: 0, overflow: 'hidden' },
  bannerImage: { width: '100%', height: 170 },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 170,
    padding: 14,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(30,20,40,0.25)',
  },
  bannerFooter: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, backgroundColor: colors.creamLow },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: space.lg,
    height: 50,
    borderRadius: radius.full,
    backgroundColor: colors.cream,
    paddingHorizontal: 16,
    ...cardShadow,
  },
  searchInput: { flex: 1, fontFamily: fonts.semibold, fontSize: 15, color: colors.text, height: '100%' },
  chips: { gap: 8, paddingVertical: space.md },
  listHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: space.sm },
  sort: { flexDirection: 'row', alignItems: 'center', gap: 2, backgroundColor: colors.creamMid, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.full },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  card: { width: '48.3%', backgroundColor: colors.cream, borderRadius: radius.lg, padding: 12, gap: 2, ...cardShadow },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemArt: {
    height: 100,
    borderRadius: radius.md,
    backgroundColor: colors.creamMid,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
    overflow: 'hidden',
  },
  itemEmoji: { fontSize: 50, lineHeight: 62 },
  lockOverlay: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(252,236,206,0.85)', alignItems: 'center', justifyContent: 'center', gap: 2 },
  buy: { marginTop: 8, height: 38, borderRadius: radius.full, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  buyOn: { backgroundColor: colors.orange, borderBottomWidth: 3, borderBottomColor: colors.orangeDark },
  buyOff: { backgroundColor: colors.border },
  buyLocked: { backgroundColor: colors.creamMid },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: space.lg, backgroundColor: colors.creamLow },
});
