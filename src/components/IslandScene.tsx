import { Image } from 'expo-image';
import { memo, useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { getItem } from '@/data/items';
import { images } from '@/data/images';
import type { PlacedItem } from '@/store/types';
import { AppText } from './AppText';

/** Width ÷ height of the island frame. Home and Edit mode must use the same value so items line up. */
export const ISLAND_ASPECT = 0.82;
export const ITEM_SIZE = 44;

type Props = {
  placed: PlacedItem[];
  /** Edit mode renders its own draggable items, so it can hide the static ones. */
  hideItems?: boolean;
  onLayout?: (e: LayoutChangeEvent) => void;
  children?: ReactNode;
};

/**
 * The island picture + decorations on top.
 * Items gently bob up and down — the animation runs on the UI thread, so it costs almost nothing.
 */
export const IslandScene = memo(function IslandScene({ placed, hideItems, onLayout, children }: Props) {
  return (
    <View style={styles.frame} onLayout={onLayout}>
      <Image source={images.island} style={StyleSheet.absoluteFill} contentFit="cover" />
      {!hideItems &&
        placed.map((p, i) => <FloatingItem key={p.uid} item={p} delay={(i % 5) * 300} />)}
      {children}
    </View>
  );
});

/** One decoration, positioned by percentage, with a soft idle bob. */
function FloatingItem({ item, delay }: { item: PlacedItem; delay: number }) {
  const bob = useSharedValue(0);

  useEffect(() => {
    bob.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-3, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 1400, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      ),
    );
  }, [bob, delay]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateY: bob.value }] }));
  const shop = getItem(item.itemId);
  if (!shop) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.item,
        { left: `${item.x * 100}%`, top: `${item.y * 100}%` },
        style,
      ]}
    >
      <ItemSprite emoji={shop.emoji} flipped={item.flipped} />
    </Animated.View>
  );
}

/** The visual for an item: emoji + a little ground shadow so it looks "placed" on the sand. */
export function ItemSprite({ emoji, flipped }: { emoji: string; flipped?: boolean }) {
  return (
    <View style={styles.sprite}>
      <View style={styles.shadow} />
      <AppText style={[styles.emoji, flipped && { transform: [{ scaleX: -1 }] }]}>{emoji}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { width: '100%', aspectRatio: ISLAND_ASPECT, overflow: 'hidden' },
  // items are centred on their x/y point
  item: { position: 'absolute', width: ITEM_SIZE, height: ITEM_SIZE, marginLeft: -ITEM_SIZE / 2, marginTop: -ITEM_SIZE / 2 },
  sprite: { width: ITEM_SIZE, height: ITEM_SIZE, alignItems: 'center', justifyContent: 'flex-end' },
  shadow: {
    position: 'absolute',
    bottom: 2,
    width: ITEM_SIZE * 0.7,
    height: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(59,47,42,0.18)',
  },
  emoji: { fontSize: 32, lineHeight: 40 },
});
