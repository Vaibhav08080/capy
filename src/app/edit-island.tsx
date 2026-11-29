/**
 * EDIT ISLAND — drag decorations around, flip them, store them back, or place new ones.
 *
 * How dragging works:
 *  - each item's position is saved as x/y between 0 and 1 (percent of the island frame)
 *  - while dragging, we only move a shared value on the UI thread (super smooth, no re-renders)
 *  - when the finger lifts, we convert pixels → percent and save it to the store once
 */
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { AppText } from '@/components/AppText';
import { IslandScene, ITEM_SIZE, ItemSprite } from '@/components/IslandScene';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { getItem, SHOP_ITEMS } from '@/data/items';
import type { PlacedItem } from '@/store/types';
import { useGameStore } from '@/store/useGameStore';
import { cardShadow, colors, radius, space } from '@/theme';

export default function EditIsland() {
  const insets = useSafeAreaInsets();
  const placed = useGameStore((s) => s.placed);
  const inventory = useGameStore((s) => s.inventory);
  const { placeItem, moveItem, flipItem, storeItem } = useGameStore.getState();

  const [frame, setFrame] = useState({ width: 0, height: 0 });
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const selected = placed.find((p) => p.uid === selectedUid);

  // Items you own but haven't placed yet
  const palette = useMemo(
    () =>
      SHOP_ITEMS.map((item) => ({
        item,
        available: (inventory[item.id] ?? 0) - placed.filter((p) => p.itemId === item.id).length,
      })).filter((x) => (inventory[x.item.id] ?? 0) > 0),
    [inventory, placed],
  );

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setFrame({ width, height });
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.sm }]}>
      <View style={styles.banner}>
        <MaterialCommunityIcons name="view-grid-outline" size={18} color={colors.brown} />
        <AppText variant="labelLg">Edit mode — drag items to place</AppText>
      </View>

      <View style={styles.frameWrap}>
        <IslandScene placed={placed} hideItems onLayout={onLayout}>
          <GridOverlay />
          {frame.width > 0 &&
            placed.map((p) => (
              <DraggableItem
                key={p.uid}
                item={p}
                frame={frame}
                selected={p.uid === selectedUid}
                onSelect={setSelectedUid}
                onDrop={moveItem}
              />
            ))}
        </IslandScene>
      </View>

      {/* bottom sheet */}
      <View style={[styles.sheet, { paddingBottom: insets.bottom + space.md }]}>
        <View style={styles.handle} />
        <View style={styles.actions}>
          <ActionButton icon="flip-horizontal" label="Flip" disabled={!selected} onPress={() => selected && flipItem(selected.uid)} />
          <ActionButton
            icon="archive-arrow-down-outline"
            label="Store"
            disabled={!selected}
            onPress={() => {
              if (!selected) return;
              storeItem(selected.uid);
              setSelectedUid(null);
              showToast(`${getItem(selected.itemId)?.emoji} back in your bag`);
            }}
          />
          <View style={{ flex: 1 }} />
          <PushButton label="Done" icon="check" height={48} style={{ width: 130 }} onPress={() => router.back()} />
        </View>

        {palette.length === 0 ? (
          <Pressable style={styles.empty} onPress={() => router.replace('/shop')}>
            <AppText variant="bodyMd" color={colors.textMuted} center>
              Your bag is empty. Visit the <AppText variant="labelLg" color={colors.orangeDark}>Shop</AppText> to buy decorations 🏮
            </AppText>
          </Pressable>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingVertical: 4 }}>
            {palette.map(({ item, available }) => (
              <Pressable
                key={item.id}
                disabled={available <= 0}
                onPress={() => placeItem(item.id)}
                style={[styles.paletteItem, available <= 0 && { opacity: 0.45 }]}
              >
                <View style={styles.countBadge}>
                  <AppText variant="labelSm" color={colors.white}>
                    ×{available}
                  </AppText>
                </View>
                <AppText style={{ fontSize: 30, lineHeight: 38 }}>{item.emoji}</AppText>
                <AppText variant="labelSm" numberOfLines={1}>
                  {item.name}
                </AppText>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

type DraggableProps = {
  item: PlacedItem;
  frame: { width: number; height: number };
  selected: boolean;
  onSelect: (uid: string) => void;
  onDrop: (uid: string, x: number, y: number) => void;
};

function DraggableItem({ item, frame, selected, onSelect, onDrop }: DraggableProps) {
  const dx = useSharedValue(0);
  const dy = useSharedValue(0);
  const lift = useSharedValue(1);
  const shop = getItem(item.itemId);

  // Once the store has the new x/y, the drag offset is already "baked in" → reset it.
  useEffect(() => {
    dx.value = 0;
    dy.value = 0;
  }, [item.x, item.y, dx, dy]);

  const commit = (tx: number, ty: number) => {
    if (Math.abs(tx) < 1 && Math.abs(ty) < 1) return; // just a tap
    onDrop(item.uid, item.x + tx / frame.width, item.y + ty / frame.height);
    // safety net: if the position was clamped at the edge, x/y may not change
    setTimeout(() => {
      dx.value = withSpring(0);
      dy.value = withSpring(0);
    }, 120);
  };

  const pan = usePanGesture({
    minDistance: 0,
    onBegin: () => {
      'worklet';
      lift.value = withSpring(1.2);
      scheduleOnRN(onSelect, item.uid);
    },
    onUpdate: (e) => {
      'worklet';
      dx.value = e.translationX;
      dy.value = e.translationY;
    },
    onFinalize: () => {
      'worklet';
      lift.value = withSpring(1);
      scheduleOnRN(commit, dx.value, dy.value);
    },
  });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: dx.value }, { translateY: dy.value }, { scale: lift.value }],
  }));

  if (!shop) return null;
  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        style={[
          styles.draggable,
          { left: item.x * frame.width - ITEM_SIZE / 2, top: item.y * frame.height - ITEM_SIZE / 2 },
          selected && styles.selected,
          style,
        ]}
      >
        {selected && (
          <View style={styles.nameTag}>
            <AppText variant="labelSm" color={colors.white} numberOfLines={1}>
              ✥ {shop.name}
            </AppText>
          </View>
        )}
        <ItemSprite emoji={shop.emoji} flipped={item.flipped} />
      </Animated.View>
    </GestureDetector>
  );
}

/** Subtle placement grid, only visible in edit mode. */
function GridOverlay() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {Array.from({ length: 9 }, (_, i) => (
        <View key={`v${i}`} style={[styles.gridLine, { left: `${(i + 1) * 10}%`, top: 0, bottom: 0, width: 1 }]} />
      ))}
      {Array.from({ length: 11 }, (_, i) => (
        <View key={`h${i}`} style={[styles.gridLine, { top: `${(i + 1) * 8.33}%`, left: 0, right: 0, height: 1 }]} />
      ))}
    </View>
  );
}

function ActionButton({ icon, label, onPress, disabled }: { icon: any; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.action, disabled && { opacity: 0.4 }]}>
      <MaterialCommunityIcons name={icon} size={18} color={colors.text} />
      <AppText variant="labelLg">{label}</AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: radius.full,
    marginBottom: space.md,
    ...cardShadow,
  },
  frameWrap: { flex: 1, marginHorizontal: space.margin, borderRadius: radius.xl, overflow: 'hidden', justifyContent: 'center', backgroundColor: '#7FD3CF' },
  gridLine: { position: 'absolute', backgroundColor: 'rgba(255,255,255,0.35)' },
  draggable: { position: 'absolute', width: ITEM_SIZE, height: ITEM_SIZE, borderRadius: 12 },
  selected: { backgroundColor: 'rgba(255,159,67,0.3)', borderWidth: 2, borderColor: colors.white },
  nameTag: {
    position: 'absolute',
    bottom: ITEM_SIZE + 4,
    alignSelf: 'center',
    backgroundColor: colors.orange,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
    minWidth: 80,
    alignItems: 'center',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: space.lg,
    marginTop: space.md,
    gap: space.md,
    ...cardShadow,
  },
  handle: { width: 44, height: 5, borderRadius: 3, backgroundColor: colors.sandDeep, alignSelf: 'center' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.creamMid,
    paddingHorizontal: 16,
    height: 48,
    borderRadius: radius.full,
    borderBottomWidth: 3,
    borderBottomColor: colors.sandDeep,
  },
  paletteItem: {
    width: 86,
    alignItems: 'center',
    gap: 2,
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.creamLow,
    borderBottomWidth: 3,
    borderBottomColor: colors.sandDeep,
  },
  countBadge: { position: 'absolute', top: 4, right: 4, backgroundColor: colors.orange, borderRadius: radius.full, paddingHorizontal: 6 },
  empty: { paddingVertical: space.lg },
});
