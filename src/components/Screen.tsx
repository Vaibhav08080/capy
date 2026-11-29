import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, space, TAB_BAR_SPACE } from '@/theme';
import { AppHeader } from './AppHeader';

type Props = {
  children: ReactNode;
  /** Show the CAPY Island header (default true). */
  header?: boolean;
  /** Wrap content in a ScrollView (default true). */
  scroll?: boolean;
  /** Leave room for the floating tab bar (default true). */
  tabBarSpace?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

/** Standard page wrapper: safe area + cream background + header + optional scroll. */
export function Screen({ children, header = true, scroll = true, tabBarSpace = true, contentStyle }: Props) {
  const insets = useSafeAreaInsets();
  const padding = {
    paddingTop: insets.top + 4,
    paddingBottom: tabBarSpace ? TAB_BAR_SPACE + insets.bottom : insets.bottom + space.lg,
  };

  const content = (
    <>
      {header && <AppHeader />}
      {children}
    </>
  );

  if (!scroll) {
    return <View style={[styles.root, styles.content, padding, contentStyle]}>{content}</View>;
  }
  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, padding, contentStyle]}
      showsVerticalScrollIndicator={false}
    >
      {content}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: space.margin },
});
