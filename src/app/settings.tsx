/**
 * SETTINGS — rename your capybara and reset progress.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

import { AppText } from '@/components/AppText';
import { ConfirmSheet } from '@/components/ConfirmSheet';
import { PushButton } from '@/components/PushButton';
import { showToast } from '@/components/Toast';
import { Card, IconButton, SectionLabel } from '@/components/ui';
import { images } from '@/data/images';
import { useGameStore } from '@/store/useGameStore';
import { colors, fonts, radius, space } from '@/theme';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const capyName = useGameStore((s) => s.capyName);
  const { setCapyName, resetProgress } = useGameStore.getState();
  const [name, setName] = useState(capyName);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={{ padding: space.lg, paddingTop: insets.top + space.md, paddingBottom: insets.bottom + 40 }}
    >
      <View style={styles.header}>
        <AppText variant="headlineLg" style={{ flex: 1 }}>
          Settings
        </AppText>
        <IconButton icon="close" onPress={() => router.back()} bg={colors.creamMid} />
      </View>

      <Card style={{ alignItems: 'center', gap: 8 }}>
        <Image source={images.capyHappy} style={styles.avatar} contentFit="cover" />
        <AppText variant="headlineMd">{capyName}</AppText>
        <AppText variant="bodySm" color={colors.textMuted}>
          Your island buddy
        </AppText>
      </Card>

      <SectionLabel>Capybara name</SectionLabel>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <TextInput value={name} onChangeText={setName} maxLength={16} style={styles.input} placeholder="Mochi" placeholderTextColor={colors.textSoft} />
        <PushButton
          label="Save"
          height={52}
          style={{ width: 100 }}
          onPress={() => {
            setCapyName(name);
            showToast(`Hi ${name.trim() || 'Mochi'}! 🦫`);
          }}
        />
      </View>

      <SectionLabel>Danger zone</SectionLabel>
      <Pressable style={styles.reset} onPress={() => setConfirmReset(true)}>
        <AppText variant="labelLg" color={colors.danger}>
          Reset all progress
        </AppText>
      </Pressable>

      <AppText variant="bodySm" color={colors.textSoft} center style={{ marginTop: space.xl }}>
        Capy v1.0 • All data stays on your phone 🔒
      </AppText>

      <ConfirmSheet
        visible={confirmReset}
        title="Start over?"
        message="Habits, oranges, island and friends will all be wiped. This can't be undone."
        confirmLabel="Yes, reset everything"
        cancelLabel="Keep my island"
        tone="danger"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetProgress();
          setConfirmReset(false);
          router.dismissTo('/');
          showToast('Fresh island 🌱');
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: space.lg },
  avatar: { width: 96, height: 96, borderRadius: 48 },
  input: {
    flex: 1,
    minWidth: 0, // lets the input shrink next to a button (needed on web)
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.creamLow,
    paddingHorizontal: 18,
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
  },
  reset: { height: 52, borderRadius: radius.full, borderWidth: 2, borderColor: colors.dangerSoft, alignItems: 'center', justifyContent: 'center' },
});
