/**
 * Light / dark mode.
 *
 * Colours are read once when the app starts (that keeps every screen simple and fast).
 * So switching the theme saves the choice and restarts the app — it takes a blink.
 *   'system' follows the phone's setting.
 */
import { File, Paths } from 'expo-file-system';
import { Appearance, Platform } from 'react-native';

export type ThemePref = 'system' | 'light' | 'dark';

const KEY = 'capy-theme';

function readPref(): ThemePref {
  try {
    if (Platform.OS === 'web') return (globalThis.localStorage?.getItem(KEY) as ThemePref) || 'system';
    const f = new File(Paths.document, `${KEY}.txt`);
    if (!f.exists) return 'system';
    const v = f.textSync().trim();
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

export const themePref: ThemePref = readPref();
export const isDark: boolean = themePref === 'dark' || (themePref === 'system' && Appearance.getColorScheme() === 'dark');

/** Save the choice and restart so every screen picks up the new colours. */
export async function setThemePref(pref: ThemePref): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      globalThis.localStorage?.setItem(KEY, pref);
      globalThis.location?.reload();
      return true;
    }
    const f = new File(Paths.document, `${KEY}.txt`);
    if (!f.exists) f.create();
    f.write(pref);
  } catch {
    return false;
  }
  try {
    const Updates = await import('expo-updates');
    await Updates.reloadAsync();
    return true;
  } catch {
    if (__DEV__) {
      try {
        require('react-native').DevSettings.reload();
        return true;
      } catch {}
    }
    // restart not possible right now: the new look applies next time the app opens
    return false;
  }
}
