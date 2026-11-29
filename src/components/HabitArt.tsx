/**
 * <HabitArt> — a little capybara DOING the habit (lifting, reading, sipping water…).
 * Picked from the habit's name/emoji, so custom habits get art too.
 * Static SVG (no animation) so long lists stay fast.
 */
import { memo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { FURS, MochiArt, type Accessory, type Eyes, type Mouth } from './mochi/MochiArt';

export type HabitArtKind =
  | 'gym' | 'run' | 'water' | 'read' | 'meditate' | 'sleep' | 'skincare' | 'study' | 'work' | 'money'
  | 'protein' | 'supplement' | 'journal' | 'phone' | 'social' | 'clean' | 'walk' | 'stretch' | 'music'
  | 'cook' | 'teeth' | 'art' | 'pray' | 'plant' | 'default';

const RULES: [HabitArtKind, RegExp][] = [
  ['gym', /gym|lift|workout|weights|push.?up|pull.?up|💪|🏋/i],
  ['run', /run|jog|10k|steps|cardio|🏃/i],
  ['water', /water|hydrat|drink|💧/i],
  ['read', /read|book|pages|📖|📚/i],
  ['meditate', /meditat|breath|mindful|calm/i],
  ['sleep', /sleep|bed|nap|wake|😴/i],
  ['skincare', /skin|face|glow|groom|serum|💆/i],
  ['study', /study|learn|course|class|exam|revis|dsa|leetcode|🧠/i],
  ['work', /cod(e|ing)|work|side.?hustle|build|project|startup|💻/i],
  ['money', /money|sav(e|ing)|invest|budget|earn|💰/i],
  ['protein', /protein|shake|\beat\b|meal|diet|🥗|🍎/i],
  ['supplement', /creatine|vitamin|supplement|pill|medic|💊/i],
  ['journal', /journal|write|diary|gratitude|✍/i],
  ['phone', /phone|screen|social media|scroll|📵/i],
  ['social', /friend|call|text|date|family|love|partner|social|❤|💌/i],
  ['clean', /clean|tidy|laundry|dishes|room|🧹/i],
  ['walk', /walk|outside|nature|sun|somewhere|explore|🚶|🌱|🗺/i],
  ['stretch', /stretch|yoga|mobility|🧘/i],
  ['music', /music|guitar|piano|sing|practi[cs]e instrument|🎸/i],
  ['cook', /cook|bake|kitchen/i],
  ['teeth', /teeth|floss|brush|🦷/i],
  ['art', /draw|paint|sketch|art|design|🎨/i],
  ['pray', /pray|namaz|puja|🙏/i],
  ['plant', /plant|garden|water the/i],
];

export function habitArtKind(name: string, emoji = ''): HabitArtKind {
  const text = `${name} ${emoji}`;
  for (const [kind, re] of RULES) if (re.test(text)) return kind;
  return 'default';
}

type Look = { eyes: Eyes; mouth: Mouth; accessory?: Accessory; blush?: number; brows?: 'none' | 'worried' | 'up' };
const LOOK: Record<HabitArtKind, Look> = {
  gym: { eyes: 'wide', mouth: 'grin', accessory: 'headband', brows: 'up' },
  run: { eyes: 'happy', mouth: 'open', accessory: 'headband' },
  water: { eyes: 'happy', mouth: 'o', blush: 0.6 },
  read: { eyes: 'calm', mouth: 'smile', accessory: 'glasses' },
  meditate: { eyes: 'closed', mouth: 'smile', blush: 0.5 },
  sleep: { eyes: 'closed', mouth: 'flat', accessory: 'nightcap', blush: 0.4 },
  skincare: { eyes: 'closed', mouth: 'smile', blush: 0.9 },
  study: { eyes: 'look', mouth: 'flat', accessory: 'glasses' },
  work: { eyes: 'calm', mouth: 'flat', accessory: 'glasses' },
  money: { eyes: 'sparkle', mouth: 'grin', blush: 0.6 },
  protein: { eyes: 'happy', mouth: 'grin', accessory: 'headband' },
  supplement: { eyes: 'open', mouth: 'smile' },
  journal: { eyes: 'look', mouth: 'smile' },
  phone: { eyes: 'calm', mouth: 'smile' },
  social: { eyes: 'happy', mouth: 'grin', accessory: 'flower', blush: 1 },
  clean: { eyes: 'happy', mouth: 'smile', accessory: 'scarf' },
  walk: { eyes: 'happy', mouth: 'smile', accessory: 'flower' },
  stretch: { eyes: 'closed', mouth: 'o', blush: 0.5 },
  music: { eyes: 'closed', mouth: 'open', blush: 0.6 },
  cook: { eyes: 'happy', mouth: 'grin', accessory: 'chef' },
  teeth: { eyes: 'wide', mouth: 'grin' },
  art: { eyes: 'look', mouth: 'smile', accessory: 'flower' },
  pray: { eyes: 'closed', mouth: 'smile', blush: 0.5 },
  plant: { eyes: 'happy', mouth: 'smile' },
  default: { eyes: 'calm', mouth: 'smile' },
};

const L = '#5E3D22';
const st = { stroke: L, strokeWidth: 2.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

/** The prop next to the capybara, in a 64x64 box (right half). */
function Prop({ kind }: { kind: HabitArtKind }) {
  switch (kind) {
    case 'gym':
    case 'protein':
      return kind === 'gym' ? (
        <G>
          <Rect x={30} y={34} width={30} height={3.5} rx={1.5} fill="#7E756B" {...st} strokeWidth={1.4} />
          <Rect x={30} y={27} width={6} height={18} rx={2} fill="#4A4A55" {...st} />
          <Rect x={54} y={27} width={6} height={18} rx={2} fill="#4A4A55" {...st} />
        </G>
      ) : (
        <G>
          <Path d="M44 28 L58 28 L56 58 L46 58 Z" fill="#F4E8DA" {...st} />
          <Path d="M45 40 L57 40 L56 58 L46 58 Z" fill="#C9935C" />
          <Rect x={43} y={23} width={16} height={6} rx={2} fill="#8EC9F0" {...st} />
        </G>
      );
    case 'run':
      return (
        <G>
          <Path d="M36 50 C36 44 42 42 46 44 L54 48 C60 50 62 54 60 58 L38 58 C36 58 36 56 36 50 Z" fill="#FF8C9B" {...st} />
          <Path d="M36 54 L60 54" {...st} strokeWidth={1.6} />
          <Path d="M44 46 L46 50 M48 47 L50 51" {...st} strokeWidth={1.4} />
          <Path d="M40 30 L52 30 M42 36 L56 36" stroke="#B9B2A8" strokeWidth={2} strokeLinecap="round" />
        </G>
      );
    case 'water':
      return (
        <G>
          <Path d="M42 30 L58 30 L55 58 L45 58 Z" fill="#DFF6FB" {...st} />
          <Path d="M43.5 40 L56.5 40 L55 58 L45 58 Z" fill="#8EC9F0" />
          <Path d="M50 18 C46 23 46 26 50 26 C54 26 54 23 50 18 Z" fill="#8EC9F0" {...st} strokeWidth={1.4} />
        </G>
      );
    case 'read':
    case 'study':
      return (
        <G>
          <Path d="M34 44 L48 40 L62 44 L62 60 L48 56 L34 60 Z" fill={kind === 'read' ? '#FF9F5A' : '#8EC9F0'} {...st} />
          <Path d="M48 40 L48 56" {...st} />
          {kind === 'study' && <Path d="M54 22 L60 16 L62 18 L56 24 Z" fill="#FFD84D" {...st} strokeWidth={1.4} />}
        </G>
      );
    case 'meditate':
    case 'pray':
      return (
        <G>
          <Path d="M40 54 C40 46 46 42 50 38 C54 42 60 46 60 54 Z" fill="#F7A8C4" {...st} />
          <Path d="M50 38 C48 44 48 50 50 54 C52 50 52 44 50 38" fill="#FFC9DB" {...st} strokeWidth={1.4} />
          <Circle cx={56} cy={22} r={2} fill="#FFD84D" />
          <Circle cx={44} cy={18} r={1.5} fill="#FFD84D" />
        </G>
      );
    case 'sleep':
      return (
        <G>
          <Path d="M52 14 C44 16 42 28 50 32 C44 32 40 26 42 20 C44 15 48 13 52 14 Z" fill="#FFD84D" {...st} strokeWidth={1.6} />
          <Path d="M54 38 L60 38 L54 46 L60 46" fill="none" {...st} strokeWidth={1.8} />
        </G>
      );
    case 'skincare':
      return (
        <G>
          <Rect x={44} y={30} width={14} height={26} rx={4} fill="#FFE0E6" {...st} />
          <Rect x={47} y={24} width={8} height={7} rx={2} fill="#F7A8C4" {...st} />
          <Circle cx={36} cy={16} r={2} fill="#FFFFFF" {...st} strokeWidth={1} />
          <Circle cx={60} cy={20} r={1.6} fill="#FFFFFF" {...st} strokeWidth={1} />
        </G>
      );
    case 'work':
      return (
        <G>
          <Rect x={38} y={34} width={24} height={16} rx={2} fill="#4A4A55" {...st} />
          <Rect x={41} y={37} width={18} height={10} rx={1} fill="#8EC9F0" />
          <Path d="M34 54 L66 54 L62 50 L38 50 Z" fill="#B9B2A8" {...st} />
        </G>
      );
    case 'money':
      return (
        <G>
          <Path d="M42 32 C36 40 38 58 50 58 C62 58 64 40 58 32 Z" fill="#E3B57E" {...st} />
          <Path d="M44 30 L56 30 L54 26 L46 26 Z" fill="#C9935C" {...st} />
          <Circle cx={50} cy={46} r={6} fill="#FFD84D" {...st} strokeWidth={1.4} />
        </G>
      );
    case 'supplement':
      return (
        <G>
          <Rect x={42} y={30} width={16} height={26} rx={3} fill="#FFFFFF" {...st} />
          <Rect x={42} y={24} width={16} height={7} rx={2} fill="#E8584A" {...st} />
          <Rect x={45} y={38} width={10} height={8} rx={1} fill="#8FD6A0" />
        </G>
      );
    case 'journal':
      return (
        <G>
          <Rect x={38} y={34} width={22} height={24} rx={2} fill="#FCECCE" {...st} />
          <Path d="M42 42 L56 42 M42 48 L54 48" {...st} strokeWidth={1.4} />
          <Path d="M58 22 L64 28 L52 40 L48 40 L48 36 Z" fill="#FFD84D" {...st} strokeWidth={1.6} />
        </G>
      );
    case 'phone':
      return (
        <G>
          <Rect x={36} y={38} width={26} height={20} rx={3} fill="#E3B57E" {...st} />
          <Rect x={43} y={26} width={12} height={20} rx={2} fill="#4A4A55" {...st} />
          <Path d="M36 44 L62 44" {...st} />
        </G>
      );
    case 'social':
      return <Path d="M50 54 C38 46 36 40 38 35 C40 30 46 30 50 35 C54 30 60 30 62 35 C64 40 62 46 50 54 Z" fill="#FF8C9B" {...st} />;
    case 'clean':
      return (
        <G>
          <Path d="M56 14 L46 48" {...st} strokeWidth={2.6} />
          <Path d="M38 46 L54 50 L50 60 L36 56 Z" fill="#FFD84D" {...st} />
        </G>
      );
    case 'walk':
    case 'plant':
      return (
        <G>
          <Path d="M50 58 L50 36" {...st} />
          <Path d="M50 44 C42 44 38 38 40 32 C46 32 50 36 50 44 Z" fill="#8FD6A0" {...st} strokeWidth={1.6} />
          <Path d="M50 40 C58 40 62 34 60 28 C54 28 50 32 50 40 Z" fill="#6DBE6A" {...st} strokeWidth={1.6} />
          {kind === 'plant' && <Path d="M42 58 L58 58 L56 50 L44 50 Z" fill="#E3B57E" {...st} />}
        </G>
      );
    case 'stretch':
      return <Rect x={34} y={54} width={30} height={5} rx={2.5} fill="#B79CE8" {...st} />;
    case 'music':
      return (
        <G>
          <Path d="M48 18 C48 30 48 40 48 50" {...st} strokeWidth={2} />
          <Ellipse cx={44} cy={52} rx={5} ry={4} fill="#5E3D22" />
          <Path d="M48 18 L58 22" {...st} />
          <Path d="M56 36 L56 46" {...st} strokeWidth={1.6} />
          <Ellipse cx={53.5} cy={47} rx={3} ry={2.4} fill="#5E3D22" />
        </G>
      );
    case 'cook':
      return (
        <G>
          <Path d="M38 42 L62 42 L59 56 L41 56 Z" fill="#7E756B" {...st} />
          <Path d="M44 36 C42 32 46 30 44 26 M50 36 C48 32 52 30 50 26 M56 36 C54 32 58 30 56 26" fill="none" stroke="#B9B2A8" strokeWidth={1.6} strokeLinecap="round" />
        </G>
      );
    case 'teeth':
      return (
        <G>
          <Rect x={40} y={36} width={22} height={5} rx={2.5} fill="#8EC9F0" {...st} />
          <Rect x={56} y={30} width={6} height={7} rx={1} fill="#FFFFFF" {...st} strokeWidth={1.4} />
        </G>
      );
    case 'art':
      return (
        <G>
          <Path d="M36 46 C36 34 60 30 62 44 C63 52 54 52 52 56 C50 60 36 58 36 46 Z" fill="#FCECCE" {...st} />
          <Circle cx={44} cy={42} r={2.4} fill="#E8584A" />
          <Circle cx={51} cy={39} r={2.4} fill="#8EC9F0" />
          <Circle cx={56} cy={45} r={2.4} fill="#8FD6A0" />
        </G>
      );
    default:
      return (
        <G>
          <Circle cx={50} cy={46} r={9} fill="#FF9F43" {...st} />
          <Path d="M50 37 C52 33 56 33 58 35 C55 37 52 37 50 37" fill="#6DBE6A" {...st} strokeWidth={1.2} />
        </G>
      );
  }
}

/** A tile with the capybara on the left half and the habit's prop on the right. */
export const HabitArt = memo(function HabitArt({ name, emoji, size = 56, tint }: { name: string; emoji?: string; size?: number; tint?: string }) {
  const kind = habitArtKind(name, emoji);
  const look = LOOK[kind];
  const capy = size * 0.86;
  return (
    <View style={{ width: size, height: size, borderRadius: size * 0.28, backgroundColor: tint ?? '#FCECCE', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: -size * 0.12, bottom: -size * 0.1 }}>
        <MaterialCapy size={capy} look={look} />
      </View>
      <Svg width={size} height={size} viewBox="0 0 64 64" style={{ position: 'absolute', left: 0, top: 0 }}>
        <Prop kind={kind} />
      </Svg>
    </View>
  );
});

function MaterialCapy({ size, look }: { size: number; look: Look }) {
  return <MochiArt size={size} eyes={look.eyes} mouth={look.mouth} brows={look.brows} blush={look.blush ?? 0.5} accessory={look.accessory ?? 'none'} colors={FURS.mochi} />;
}
