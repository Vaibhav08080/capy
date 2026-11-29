/**
 * DECORATE — shop and placement in one place. Buy something → it lands on the island,
 * selected, ready to drag. Items stay on dry sand (no floating in the sea).
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { ActionSheet } from '@/components/ActionSheet';
import { AppText } from '@/components/AppText';
import { clampToIsland, IslandScene, ISLAND_ASPECT, ITEM_SIZE_RATIO } from '@/components/island/IslandScene';
import { ItemArt, VARIANT_COLORS } from '@/components/island/ItemArt';
import { OrangeCounter } from '@/components/OrangeCounter';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { Chip, IconButton } from '@/components/ui';
import { CATEGORY_LABELS, getItem, SHOP_ITEMS, type ItemCategory, type ShopItem } from '@/data/items';
import { feedback } from '@/lib/feedback';
import { playSound } from '@/lib/sound';
import { mochiReact } from '@/store/mochiBus';
import { useLevel } from '@/store/selectors';
import type { PlacedItem } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { colors, radius, space } from '@/theme';

type Tab = 'shop' | 'bag';
type Sort = 'newest' | 'cheapest' | 'priciest';
const SORT_LABEL: Record<Sort, string> = { newest: 'Newest', cheapest: 'Cheapest', priciest: 'Priciest' };

export default function Decorate() {
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  // keep the island small enough that the shop panel has room
  const width = Math.min(screenW, (screenH * 0.46) * ISLAND_ASPECT, 520);

  const placed = useGameStore((s) => s.placed);
  const inventory = useGameStore((s) => s.inventory);
  const oranges = useGameStore((s) => s.oranges);
  const { level } = useLevel();
  const { buyItem, placeItem, moveItem, flipItem, storeItem } = useGameStore.getState();

  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>('shop');
  const [category, setCategory] = useState<ItemCategory | 'all'>('all');
  const [preview, setPreview] = useState<ShopItem | null>(null);
  const [variant, setVariant] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<Sort>('newest');

  const bag = useMemo(
    () =>
      Object.entries(inventory)
        .map(([id, n]) => ({ item: getItem(id), free: n - placed.filter((p) => p.itemId === id).length }))
        .filter((x): x is { item: ShopItem; free: number } => !!x.item && x.free > 0),
    [inventory, placed],
  );
  const wishId = useGameStore((s) => s.wish?.itemId);
  const shopList = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = SHOP_ITEMS.filter((i) => (category === 'all' || i.category === category) && (!q || i.name.toLowerCase().includes(q)));
    if (sort === 'cheapest') return [...list].sort((a, b) => a.price - b.price);
    if (sort === 'priciest') return [...list].sort((a, b) => b.price - a.price);
    const sorted = [...list].sort((a, b) => (b.added ?? 1) - (a.added ?? 1));
    // Mochi's wish always first
    return sorted.sort((a, b) => Number(b.id === wishId) - Number(a.id === wishId));
  }, [category, query, sort, wishId]);
  const selectedItem = placed.find((p) => p.uid === selected);

  const buy = (item: ShopItem) => {
    const res = buyItem(item.id);
    if (!res.ok) {
      showToast(res.reason);
      return;
    }
    feedback.success();
    setSelected(res.uid);
    if (res.grantedWish) {
      mochiReact('excited');
      playSound('levelup');
      showToast(`A ${item.name.toLowerCase()}! That was my wish! I'm going to cry. Happy tears.`);
    } else {
      mochiReact('surprised');
      showToast(`${item.name}'s down. Drag it wherever feels right.`);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <IconButton icon="arrow-left" label="Back" bg={colors.creamMid} onPress={() => router.back()} />
        <AppText variant="title" style={{ flex: 1, marginLeft: 12 }}>
          Decorate
        </AppText>
        <OrangeCounter />
      </View>

      <View style={styles.islandWrap}>
        <Pressable onPress={() => setSelected(null)} accessibilityLabel="Deselect">
          <IslandScene width={width} placed={placed} hideItems interactive={false} stage={useGameStore.getState().storyStage}>
            {[...placed]
              .sort((a, b) => a.y - b.y)
              .map((p) => (
                <Draggable key={p.uid} item={p} width={width} height={width / ISLAND_ASPECT} selected={p.uid === selected} onSelect={setSelected} onDrop={moveItem} />
              ))}
          </IslandScene>
        </Pressable>
      </View>

      <View style={[styles.panel, { paddingBottom: insets.bottom + space.md }]}>
        {selectedItem ? (
          <View style={styles.selectedBar}>
            <ItemArt id={selectedItem.itemId} size={44} />
            <AppText variant="headline" style={{ flex: 1 }} numberOfLines={1}>
              {getItem(selectedItem.itemId)?.name}
            </AppText>
            <IconButton icon="flip-horizontal" label="Flip" bg={colors.creamMid} onPress={() => flipItem(selectedItem.uid)} />
            <IconButton
              icon="archive-arrow-down-outline"
              label="Put away"
              bg={colors.creamMid}
              onPress={() => {
                storeItem(selectedItem.uid);
                setSelected(null);
              }}
            />
            <IconButton icon="check" label="Done" bg={colors.orange} color={colors.onOrange} onPress={() => setSelected(null)} />
          </View>
        ) : (
          <>
            <View style={styles.tabs}>
              <Chip label="Shop" active={tab === 'shop'} onPress={() => setTab('shop')} />
              <Chip label={`Your bag${bag.length ? ` · ${bag.reduce((n, b) => n + b.free, 0)}` : ''}`} active={tab === 'bag'} onPress={() => setTab('bag')} />
            </View>
            {tab === 'shop' && (
              <ScrollView horizontal style={{ flexGrow: 0 }} showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: space.sm }}>
                {(['all', ...Object.keys(CATEGORY_LABELS)] as (ItemCategory | 'all')[]).map((c) => (
                  <Pressable key={c} onPress={() => setCategory(c)} style={[styles.cat, category === c && styles.catOn]}>
                    <AppText variant="caption" color={category === c ? colors.text : colors.textSoft}>
                      {c === 'all' ? 'All' : CATEGORY_LABELS[c]}
                    </AppText>
                  </Pressable>
                ))}
              </ScrollView>
            )}
            {tab === 'shop' && (
              <View style={styles.searchRow}>
                <View style={styles.search}>
                  <MaterialCommunityIcons name="magnify" size={18} color={colors.textSoft} />
                  <TextInput value={query} onChangeText={setQuery} placeholder="Search the shop" placeholderTextColor={colors.textSoft} style={styles.searchInput} returnKeyType="search" />
                </View>
                <Pressable
                  style={styles.sortBtn}
                  accessibilityRole="button"
                  onPress={() => setSort((s) => (s === 'newest' ? 'cheapest' : s === 'cheapest' ? 'priciest' : 'newest'))}
                >
                  <MaterialCommunityIcons name="sort" size={16} color={colors.text} />
                  <AppText variant="caption">{SORT_LABEL[sort]}</AppText>
                </Pressable>
              </View>
            )}
          </>
        )}

        {!selectedItem && (
          <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
            {tab === 'shop' &&
              shopList.map((item) => {
                const locked = level < item.minLevel;
                return (
                  <Pressable
                    key={item.id}
                    style={[styles.tile, locked && { opacity: 0.5 }]}
                    onPress={() => {
                      setVariant(item.variants?.[0] ?? null);
                      setPreview(item);
                    }}
                    accessibilityLabel={`${item.name}, ${item.price} oranges`}
                  >
                    {item.id === wishId && (
                      <View style={styles.wish}>
                        <AppText variant="caption" color={colors.white} style={{ fontSize: 10, lineHeight: 13 }}>
                          Mochi's wish
                        </AppText>
                      </View>
                    )}
                    <ItemArt id={item.variants ? `${item.id}@${item.variants[0]}` : item.id} size={56} />
                    <AppText variant="caption" numberOfLines={1} style={{ maxWidth: '100%' }}>
                      {item.name}
                    </AppText>
                    {item.variants && (
                      <AppText variant="caption" color={colors.textSoft} style={{ fontSize: 10, lineHeight: 12 }}>
                        {item.variants.length} colours
                      </AppText>
                    )}
                    <View style={styles.price}>
                      {locked ? (
                        <>
                          <MaterialCommunityIcons name="lock" size={12} color={colors.textSoft} />
                          <AppText variant="caption" color={colors.textSoft}>
                            Lv {item.minLevel}
                          </AppText>
                        </>
                      ) : (
                        <AppText variant="caption" color={oranges >= item.price ? colors.orangeText : colors.textSoft}>
                          {item.price} oranges
                        </AppText>
                      )}
                    </View>
                  </Pressable>
                );
              })}
            {tab === 'bag' &&
              (bag.length === 0 ? (
                <AppText variant="bodySm" color={colors.textMuted} center style={{ width: '100%', paddingVertical: space.xl }}>
                  Everything you own is on the island.
                </AppText>
              ) : (
                bag.map(({ item, free }) => (
                  <Pressable
                    key={item.id}
                    style={styles.tile}
                    onPress={() => {
                      const uid = placeItem(item.id);
                      if (uid) setSelected(uid);
                    }}
                  >
                    <ItemArt id={item.id} size={58} />
                    <AppText variant="caption" color={colors.textMuted}>
                      ×{free}
                    </AppText>
                  </Pressable>
                ))
              ))}
          </ScrollView>
        )}
      </View>

      <ActionSheet visible={!!preview} title={preview?.name ?? ''} onClose={() => setPreview(null)}>
        {preview && (
          <View style={{ alignItems: 'center', gap: space.md }}>
            <View style={styles.previewArt}>
              <ItemArt id={variant ? `${preview.id}@${variant}` : preview.id} size={110} />
            </View>
            {preview.note && (
              <AppText variant="bodySm" color={colors.textMuted} center>
                {preview.note}
              </AppText>
            )}
            {preview.variants && (
              <View style={styles.swatches}>
                {preview.variants.map((v) => (
                  <Pressable
                    key={v}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: v === variant }}
                    accessibilityLabel={v}
                    onPress={() => {
                      feedback.tap();
                      setVariant(v);
                    }}
                    style={[styles.swatch, { backgroundColor: VARIANT_COLORS[v] }, v === variant && styles.swatchOn]}
                  />
                ))}
              </View>
            )}
            {level < preview.minLevel ? (
              <AppText color={colors.textMuted} center>
                Unlocks at level {preview.minLevel} ({preview.minLevel - level} {preview.minLevel - level === 1 ? 'level' : 'levels'} to go)
              </AppText>
            ) : (
              <PushButton
                label={oranges >= preview.price ? `Buy for ${preview.price} oranges` : `${preview.price - oranges} more oranges. Soon.`}
                disabled={oranges < preview.price}
                style={{ alignSelf: 'stretch' }}
                onPress={() => {
                  const item = preview;
                  const id = variant ? `${item.id}@${variant}` : item.id;
                  setPreview(null);
                  buy({ ...item, id, name: variant ? `${item.name} (${variant})` : item.name });
                }}
              />
            )}
          </View>
        )}
      </ActionSheet>
    </View>
  );
}

function Draggable({ item, width, height, selected, onSelect, onDrop }: { item: PlacedItem; width: number; height: number; selected: boolean; onSelect: (uid: string) => void; onDrop: (uid: string, x: number, y: number) => void }) {
  const size = width * ITEM_SIZE_RATIO;
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const lift = useSharedValue(1);

  // a squash-and-stretch "plop" when an item first appears
  useEffect(() => {
    lift.value = withSequence(withTiming(1.15, { duration: 180 }), withSpring(1, { damping: 11, stiffness: 140 }));
  }, [lift]);
  useEffect(() => {
    dx.value = 0;
    dy.value = 0;
  }, [item.x, item.y, dx, dy]);

  const commit = (tx: number, ty: number) => {
    if (Math.abs(tx) < 2 && Math.abs(ty) < 2) return;
    const p = clampToIsland(item.x + tx / width, item.y + ty / height, useGameStore.getState().storyStage);
    onDrop(item.uid, p.x, p.y);
    feedback.soft();
    setTimeout(() => {
      dx.value = withSpring(0);
      dy.value = withSpring(0);
    }, 120);
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      'worklet';
      lift.value = withSpring(1.15);
      scheduleOnRN(onSelect, item.uid);
    },
    onUpdate: (e) => {
      'worklet';
      dx.value = e.translationX;
      dy.value = e.translationY;
    },
    onFinalize: () => {
      'worklet';
      lift.value = withSequence(withTiming(0.9, { duration: 80 }), withSpring(1, { damping: 8 }));
      scheduleOnRN(commit, dx.value, dy.value);
    },
  });

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: dx.value }, { translateY: dy.value }, { scale: lift.value }] }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[{ position: 'absolute', left: item.x * width - size / 2, top: item.y * height - size * 0.92, width: size, height: size, transformOrigin: 'bottom' }, style]}>
        {selected && <View style={styles.selectRing} />}
        <ItemArt id={item.itemId} size={size} flipped={item.flipped} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', height: 56, paddingHorizontal: space.margin },
  islandWrap: { alignItems: 'center', borderRadius: radius.lg, overflow: 'hidden', marginHorizontal: space.margin, alignSelf: 'center' },
  panel: { flex: 1, backgroundColor: colors.cream, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, marginTop: space.md, paddingHorizontal: space.margin, paddingTop: space.md },
  tabs: { flexDirection: 'row', gap: 8 },
  cat: { paddingHorizontal: 12, height: 30, justifyContent: 'center', borderRadius: radius.full },
  catOn: { backgroundColor: colors.creamMid },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingBottom: space.lg },
  tile: { width: '30.8%', paddingVertical: 8, paddingHorizontal: 4, borderRadius: radius.md, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', gap: 2 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: space.sm },
  search: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 12, borderRadius: radius.full, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border },
  searchInput: { flex: 1, fontSize: 14, color: colors.text, paddingVertical: 0 },
  sortBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 40, paddingHorizontal: 12, borderRadius: radius.full, backgroundColor: colors.creamMid },
  wish: { position: 'absolute', top: -7, alignSelf: 'center', paddingHorizontal: 6, paddingVertical: 1, borderRadius: 8, backgroundColor: '#E8587A', zIndex: 2 },
  swatches: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  swatch: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: colors.border },
  swatchOn: { borderColor: colors.text, borderWidth: 3, transform: [{ scale: 1.12 }] },
  price: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  selectedBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: space.md },
  selectRing: { position: 'absolute', left: -4, right: -4, top: -4, bottom: -4, borderRadius: 16, borderWidth: 2, borderColor: colors.white, backgroundColor: 'rgba(255,255,255,0.25)' },
  previewArt: { width: 160, height: 160, borderRadius: radius.lg, backgroundColor: colors.cream, alignItems: 'center', justifyContent: 'center' },
});
