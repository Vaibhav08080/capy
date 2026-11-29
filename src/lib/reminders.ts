/**
 * Gentle local notifications (no server):
 *  - one daily reminder at the time you choose, in Mochi's voice
 *  - "your focus session is done" when a timer ends while the app is closed
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const DAILY_ID = 'capy-daily';
const FOCUS_ID = 'capy-focus-done';

const LINES = [
  'The water is warm. Got a minute for one little habit?',
  "I saved you a spot in the spring. No rush.",
  'One tiny thing today is plenty. I believe in you.',
  "I balanced my orange all day. Your turn to do something small?",
];

let handlerSet = false;
function setup() {
  if (handlerSet || Platform.OS === 'web') return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('gentle', { name: 'Gentle reminders', importance: Notifications.AndroidImportance.DEFAULT }).catch(() => {});
  }
}

export async function askPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  setup();
  try {
    const res = await Notifications.requestPermissionsAsync();
    return res.granted;
  } catch {
    return false;
  }
}

/** hour = 0..23, or null to turn the daily reminder off. */
export async function scheduleDailyReminder(hour: number | null, name: string) {
  if (Platform.OS === 'web') return;
  setup();
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_ID).catch(() => {});
    if (hour === null) return;
    await Notifications.scheduleNotificationAsync({
      identifier: DAILY_ID,
      content: { title: name, body: LINES[new Date().getDate() % LINES.length] },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute: 0, channelId: 'gentle' },
    });
  } catch {}
}

export async function scheduleFocusDone(seconds: number, name: string) {
  if (Platform.OS === 'web' || seconds <= 0) return;
  setup();
  try {
    await Notifications.cancelScheduledNotificationAsync(FOCUS_ID).catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: FOCUS_ID,
      content: { title: 'Focus done! 🍊', body: `${name} is so proud. Come collect your oranges.` },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.round(seconds), channelId: 'gentle' },
    });
  } catch {}
}

export function cancelFocusDone() {
  if (Platform.OS === 'web') return;
  Notifications.cancelScheduledNotificationAsync(FOCUS_ID).catch(() => {});
}
