/**
 * App entry: Expo Router, plus the Android home-screen widget's background handler.
 */
import 'expo-router/entry';

import { Platform } from 'react-native';

if (Platform.OS === 'android') {
  try {
    // loaded lazily so iOS/web never touch the native widget module (and Expo Go, which lacks it, skips it)
    const { registerWidgetTaskHandler } = require('react-native-android-widget');
    const { widgetTaskHandler } = require('./src/widget/handler');
    registerWidgetTaskHandler(widgetTaskHandler);
  } catch {}
}
