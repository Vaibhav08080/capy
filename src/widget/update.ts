/** Ask Android to redraw the Capy widget (no-op on iOS/web or if no widget is placed). */
import { Platform } from 'react-native';

export async function updateWidget() {
  if (Platform.OS !== 'android') return;
  try {
    const { requestWidgetUpdate } = require('react-native-android-widget');
    const React = require('react');
    const { CapyWidget } = require('./CapyWidget');
    const { readWidgetData, WIDGET_NAME } = require('./handler');
    const data = await readWidgetData();
    await requestWidgetUpdate({
      widgetName: WIDGET_NAME,
      renderWidget: () => ({ light: React.createElement(CapyWidget, { data }), dark: React.createElement(CapyWidget, { data, dark: true }) }),
    });
  } catch {
    // widget module missing (Expo Go) — nothing to update
  }
}
