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
  "Water's warm. Got a minute for something small?",
  'I saved you a spot in the spring. No rush.',
  'One tiny thing today is plenty. Even a sip.',
  'Pip and I are just floating. Come float with us?',
  'I counted to 4 and then thought of you.',
  'The steam is low today. One small thing would help.',
  "Not today's problem? Maybe just one small one.",
]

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

/**
 * hour = 0..23, or null to turn the daily nudge off.
 * One weekly note per weekday, each with its own line, so it isn't the same text every day.
 */
export async function scheduleDailyReminder(hour: number | null, name: string) {
  if (Platform.OS === 'web') return;
  setup();
  try {
    await Notifications.cancelScheduledNotificationAsync(DAILY_ID).catch(() => {});
    for (let wd = 1; wd <= 7; wd++) await Notifications.cancelScheduledNotificationAsync(`${DAILY_ID}-${wd}`).catch(() => {});
    if (hour === null) return;
    for (let wd = 1; wd <= 7; wd++) {
      await Notifications.scheduleNotificationAsync({
        identifier: `${DAILY_ID}-${wd}`,
        content: { title: name, body: LINES[(wd - 1) % LINES.length] },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: wd, hour, minute: 0, channelId: 'gentle' },
      });
    }
  } catch {}
}

export async function scheduleFocusDone(seconds: number, name: string) {
  if (Platform.OS === 'web' || seconds <= 0) return;
  setup();
  try {
    await Notifications.cancelScheduledNotificationAsync(FOCUS_ID).catch(() => {});
    await Notifications.scheduleNotificationAsync({
      identifier: FOCUS_ID,
      content: { title: name, body: 'Time\'s up. I stayed still the whole time. Come see what washed up?' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: Math.round(seconds), channelId: 'gentle' },
    });
  } catch {}
}

export function cancelFocusDone() {
  if (Platform.OS === 'web') return;
  Notifications.cancelScheduledNotificationAsync(FOCUS_ID).catch(() => {});
}
