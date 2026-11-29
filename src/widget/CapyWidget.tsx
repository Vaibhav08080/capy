/**
 * Android home-screen widget: Mochi + today's progress + the next small thing.
 * Rendered by react-native-android-widget (native Android views, not React Native views),
 * so it only uses FlexWidget / TextWidget / SvgWidget.
 */
import { FlexWidget, SvgWidget, TextWidget } from 'react-native-android-widget';

export type WidgetData = {
  name: string;
  done: number;
  total: number;
  streak: number;
  next?: string;
  oranges: number;
};

const MOCHI_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
<ellipse cx="50" cy="62" rx="40" ry="34" fill="#B07A4F" stroke="#5E3D22" stroke-width="3"/>
<circle cx="24" cy="36" r="8" fill="#B07A4F" stroke="#5E3D22" stroke-width="3"/>
<circle cx="76" cy="36" r="8" fill="#B07A4F" stroke="#5E3D22" stroke-width="3"/>
<ellipse cx="50" cy="70" rx="20" ry="14" fill="#8A5C3A"/>
<path d="M33 54 L43 55 M57 55 L67 54" stroke="#2A1E17" stroke-width="3.5" stroke-linecap="round"/>
<ellipse cx="30" cy="64" rx="6" ry="4" fill="#F7A8B8" opacity="0.8"/>
<ellipse cx="70" cy="64" rx="6" ry="4" fill="#F7A8B8" opacity="0.8"/>
<circle cx="50" cy="20" r="11" fill="#FF9F43" stroke="#5E3D22" stroke-width="3"/>
<path d="M50 9 C53 4 59 4 61 7 C57 9 53 9 50 9" fill="#6DBE6A"/>
</svg>`;

export function CapyWidget({ data, dark = false }: { data: WidgetData | null; dark?: boolean }) {
  const bg = dark ? '#272120' : '#FFF8F1';
  const text = dark ? '#F4E9DC' : '#3B2F2A';
  const muted = dark ? '#CDBDAA' : '#6B5A4F';
  const track = dark ? '#383029' : '#FCECCE';
  const pct = data && data.total > 0 ? Math.min(1, data.done / data.total) : 0;
  const allDone = !!data && data.total > 0 && data.done >= data.total;

  return (
    <FlexWidget
      clickAction="OPEN_APP"
      accessibilityLabel="Open Capy"
      style={{ height: 'match_parent', width: 'match_parent', backgroundColor: bg, borderRadius: 24, padding: 14, flexDirection: 'row', alignItems: 'center' }}
    >
      <FlexWidget style={{ width: 64, height: 64, backgroundColor: '#DDF4F2', borderRadius: 32, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
        <SvgWidget svg={MOCHI_SVG} style={{ width: 52, height: 52 }} />
      </FlexWidget>
      <FlexWidget style={{ flex: 1, flexDirection: 'column' }}>
        <TextWidget
          text={!data ? 'Open Capy to start' : allDone ? `All done. ${data.name} is floating.` : `${data.done} of ${data.total} small things`}
          style={{ fontSize: 15, fontWeight: '700', color: text }}
          maxLines={1}
          truncate="END"
        />
        <FlexWidget style={{ height: 8, width: 'match_parent', backgroundColor: track, borderRadius: 4, marginTop: 6, marginBottom: 6, flexDirection: 'row' }}>
          <FlexWidget style={{ height: 8, flex: Math.max(0.001, pct), backgroundColor: '#3E9A4A', borderRadius: 4 }} />
          <FlexWidget style={{ height: 8, flex: Math.max(0.001, 1 - pct) }} />
        </FlexWidget>
        <TextWidget
          text={data?.next && !allDone ? `Next: ${data.next}` : data ? `${data.streak} warm days · ${data.oranges} oranges` : 'Small things warm the spring'}
          style={{ fontSize: 12, color: muted }}
          maxLines={1}
          truncate="END"
        />
      </FlexWidget>
    </FlexWidget>
  );
}
