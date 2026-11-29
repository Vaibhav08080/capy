/**
 * Backup & restore — everything lives on the phone, so this is how you keep your island
 * when you change phones or reinstall.
 *
 *   exportBackup()   writes the save to a .json file and opens the share sheet
 *                    (save it to Drive, send it to yourself on WhatsApp…)
 *   importBackup()   pick that file again → the island comes back exactly as it was
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { todayKey } from '@/lib/dates';
import { useGameStore } from '@/store/useGameStore';

const SAVE_KEY = 'capy-save-v1';

export async function exportBackup(): Promise<{ ok: boolean; message: string }> {
  try {
    const raw = (await AsyncStorage.getItem(SAVE_KEY)) ?? JSON.stringify({ state: {}, version: 0 });
    const payload = JSON.stringify({ app: 'capy', exportedAt: new Date().toISOString(), save: JSON.parse(raw) });
    const name = `capy-backup-${todayKey()}.json`;

    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
      useGameStore.getState().markBackedUp();
      return { ok: true, message: 'Saved. Keep it somewhere safe.' };
    }

    const file = new File(Paths.cache, name);
    if (file.exists) file.delete();
    file.create();
    await file.write(payload);
    if (!(await Sharing.isAvailableAsync())) return { ok: false, message: 'Sharing isn\'t available on this phone.' };
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Save your Capy backup' });
    useGameStore.getState().markBackedUp();
    return { ok: true, message: 'Island packed up. Keep that file safe.' };
  } catch {
    return { ok: false, message: 'Hm. The backup floated away. Try again?' };
  }
}

export async function importBackup(): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain', '*/*'], copyToCacheDirectory: true });
    if (res.canceled || !res.assets?.[0]) return { ok: false, message: '' };
    const asset = res.assets[0];
    const text = Platform.OS === 'web' && asset.file ? await asset.file.text() : await new File(asset.uri).text();
    const data = JSON.parse(text);
    const save = data?.save ?? data; // also accept a bare save
    if (!save?.state || typeof save.state !== 'object' || !('hasOnboarded' in save.state)) {
      return { ok: false, message: 'That doesn\'t look like a Capy backup.' };
    }
    await AsyncStorage.setItem(SAVE_KEY, JSON.stringify(save));
    await useGameStore.persist.rehydrate();
    return { ok: true, message: 'Welcome back. Everything\'s exactly where you left it.' };
  } catch {
    return { ok: false, message: 'Couldn\'t read that file. Is it a Capy backup?' };
  }
}
