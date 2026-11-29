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
 * Asked once, the first time a focus session starts, so the
 * "session's done" and running-timer notes can show. Never nags again.
 */
export async function askOnceForFocus() {
  if (Platform.OS === 'web') return;
  setup();
  try {
    const cur = await Notifications.getPermissionsAsync();
    if (cur.status === 'undetermined' && cur.canAskAgain) await Notifications.requestPermissionsAsync();
  } catch {}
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

// ───────── per-habit reminders ─────────

const HABIT_PREFIX = 'capy-habit-';

type HabitLike = { id: string; name: string; reminder?: { hour: number; minute: number } | null; repeat: { type: string; weekdays?: number[] } };

const HABIT_LINES = [
  (h: string) => `Time for ${h}? Even a tiny bit counts.`,
  (h: string) => `${h} o'clock. I'll be in the spring, cheering quietly.`,
  (h: string) => `Psst. ${h}. Then come say hi.`,
];

/**
 * Re-schedule every habit's reminder (cheap, and keeps things simple).
 * Daily habits on chosen weekdays get one weekly notification per weekday; others get a daily one.
 */
export async function syncHabitReminders(habits: HabitLike[]) {
  if (Platform.OS === 'web') return;
  setup();
  try {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    await Promise.all(scheduled.filter((n) => n.identifier.startsWith(HABIT_PREFIX)).map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)));
    for (const h of habits) {
      if (!h.reminder) continue;
      const { hour, minute } = h.reminder;
      const body = HABIT_LINES[h.name.length % HABIT_LINES.length](h.name);
      const days = h.repeat.type === 'daily' && h.repeat.weekdays && h.repeat.weekdays.length < 7 ? h.repeat.weekdays : null;
      if (days) {
        for (const wd of days) {
          await Notifications.scheduleNotificationAsync({
            identifier: `${HABIT_PREFIX}${h.id}-${wd}`,
            content: { title: h.name, body },
            // our weekdays: 0 = Mon … 6 = Sun → expo: 1 = Sun … 7 = Sat
            trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: ((wd + 1) % 7) + 1, hour, minute, channelId: 'gentle' },
          });
        }
      } else {
        await Notifications.scheduleNotificationAsync({
          identifier: `${HABIT_PREFIX}${h.id}`,
          content: { title: h.name, body },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'gentle' },
        });
      }
    }
  } catch {}
}

// ───────── "focus running" notification (when you leave the app mid-session) ─────────

const RUNNING_ID = 'capy-running';

/** Shows a quiet, sticky note with the end time while the app is in the background. */
export async function showRunningSession(name: string, secondsLeft: number | null, paused: boolean) {
  if (Platform.OS === 'web') return;
  setup();
  try {
    const ends = secondsLeft !== null ? new Date(Date.now() + secondsLeft * 1000) : null;
    const time = ends ? ends.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : '';
    await Notifications.scheduleNotificationAsync({
      identifier: RUNNING_ID,
      content: {
        title: paused ? `${name} is waiting (paused)` : `${name} is soaking with you`,
        body: paused ? 'Your focus session is paused. Tap to come back.' : ends ? `Focus ends at ${time} · ${Math.ceil(secondsLeft! / 60)} min left` : 'Stopwatch running. Tap to come back.',
        sticky: true,
        autoDismiss: false,
        priority: Notifications.AndroidNotificationPriority.LOW,
      },
      trigger: null,
    });
  } catch {}
}

export function hideRunningSession() {
  if (Platform.OS === 'web') return;
  Notifications.dismissNotificationAsync(RUNNING_ID).catch(() => {});
  Notifications.cancelScheduledNotificationAsync(RUNNING_ID).catch(() => {});
}
