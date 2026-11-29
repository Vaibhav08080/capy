import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { colors, radius, softShadow } from '@/theme';
import { AppText } from './AppText';

/** One short line from Mochi, beside him, with a little tail pointing at him. */
export function SpeechBubble({ text, left, top, maxWidth }: { text: string; left: number; top: number; maxWidth: number }) {
  return (
    <Animated.View
      key={text}
      entering={FadeIn.duration(300).delay(250)}
      exiting={FadeOut.duration(300)}
      pointerEvents="none"
      style={[styles.wrap, { left, top, maxWidth }]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.tail} />
      <View style={styles.bubble}>
        <AppText variant="label">{text}</AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', flexDirection: 'row', alignItems: 'center' },
  bubble: { flexShrink: 1, backgroundColor: colors.surface, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.md, ...softShadow },
  tail: { width: 12, height: 12, backgroundColor: colors.surface, transform: [{ rotate: '45deg' }], marginRight: -7, zIndex: 1 },
});
