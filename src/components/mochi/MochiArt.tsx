/**
 * Mochi, drawn in code (SVG). Every part is separate so it can change or animate:
 * eyes, mouth, brows, blush, accessories. Friends are the same capybara with a
 * different fur colour + accessory, so the whole cast shares one art style.
 *
 * viewBox is 200 x 200. The orange on the head is NOT drawn here — <Mochi> renders it
 * on top so it can bob on its own.
 */
import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export type Eyes = 'open' | 'calm' | 'happy' | 'closed' | 'sad' | 'wide' | 'sparkle' | 'look';
export type Mouth = 'smile' | 'open' | 'flat' | 'frown' | 'o' | 'grin';
export type Accessory = 'none' | 'chef' | 'nightcap' | 'headband' | 'ninja' | 'helmet' | 'glasses' | 'flower' | 'scarf';

export type FurColors = { fur: string; dark: string; belly: string; muzzle: string };

export const FURS: Record<'mochi' | 'cocoa' | 'honey' | 'ash' | 'peach', FurColors> = {
  mochi: { fur: '#B47A4E', dark: '#9C6640', belly: '#C8925F', muzzle: '#8B5A37' },
  cocoa: { fur: '#8E5B3A', dark: '#734629', belly: '#A87451', muzzle: '#6B4128' },
  honey: { fur: '#C9935C', dark: '#AE7A46', belly: '#DDAE78', muzzle: '#9C6A3E' },
  ash: { fur: '#9A8676', dark: '#7F6C5E', belly: '#B3A193', muzzle: '#6E5D51' },
  peach: { fur: '#C98E6E', dark: '#AF7556', belly: '#DEAA8D', muzzle: '#9E6A4F' },
};

const INK = '#2A1E17';
const LINE = '#5E3D22';

type Props = {
  size: number;
  eyes?: Eyes;
  mouth?: Mouth;
  brows?: 'none' | 'worried' | 'up';
  blush?: number; // 0..1 opacity
  accessory?: Accessory;
  colors?: FurColors;
  /** Hide feet/shadow (used when soaking in the hot spring). */
  soaking?: boolean;
  /** Where he's looking: -1 (left) … 1 (right). Moves the pupils. */
  gaze?: number;
  /** Don't draw the eyes here (the animated <MochiEyes> layer draws them on top). */
  noEyes?: boolean;
};

export const MochiArt = memo(function MochiArt({
  size,
  eyes = 'open',
  mouth = 'smile',
  brows = 'none',
  blush = 0.55,
  accessory = 'none',
  colors = FURS.mochi,
  soaking = false,
  gaze = 0,
  noEyes = false,
}: Props) {
  const c = colors;
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      {!soaking && <Ellipse cx={100} cy={192} rx={62} ry={7} fill="#3B2F2A" opacity={0.12} />}

      {/* ears */}
      <Path d="M58 52 C54 38 70 34 76 46" fill={c.dark} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />
      <Path d="M142 52 C146 38 130 34 124 46" fill={c.dark} stroke={LINE} strokeWidth={3.5} strokeLinejoin="round" />

      {/* chubby one-piece body */}
      <Path
        d="M100 40 C142 40 162 56 166 92 C172 134 170 168 152 182 C134 194 66 194 48 182 C30 168 28 134 34 92 C38 56 58 40 100 40 Z"
        fill={c.fur}
        stroke={LINE}
        strokeWidth={3.6}
        strokeLinejoin="round"
      />
      {/* soft top highlight for volume */}
      <Ellipse cx={100} cy={56} rx={30} ry={7} fill="#FFFFFF" opacity={0.07} />
      {/* belly */}
      <Path d="M68 144 C68 124 132 124 132 144 C132 172 122 186 100 186 C78 186 68 172 68 144 Z" fill={c.belly} />
      {/* fur tuft */}
      <Path d="M92 42 Q96 34 100 41 Q104 34 108 42" fill="none" stroke={LINE} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />

      {/* muzzle + nostrils */}
      <Rect x={60} y={76} width={80} height={46} rx={23} fill={c.muzzle} />
      <Ellipse cx={88} cy={86} rx={3.6} ry={2.4} fill={INK} transform="rotate(25 88 86)" />
      <Ellipse cx={112} cy={86} rx={3.6} ry={2.4} fill={INK} transform="rotate(-25 112 86)" />

      {/* blush */}
      <Ellipse cx={52} cy={94} rx={10} ry={5.5} fill="#F29C97" opacity={blush} />
      <Ellipse cx={148} cy={94} rx={10} ry={5.5} fill="#F29C97" opacity={blush} />

      {!noEyes && (
        <G transform={`translate(${gaze * 4} 0)`}>
          <EyesShape kind={eyes} />
        </G>
      )}
      {brows === 'worried' && (
        <G>
          <Path d="M58 54 Q64 51 74 56" fill="none" stroke={LINE} strokeWidth={2.8} strokeLinecap="round" />
          <Path d="M142 54 Q136 51 126 56" fill="none" stroke={LINE} strokeWidth={2.8} strokeLinecap="round" />
        </G>
      )}
      {brows === 'up' && (
        <G>
          <Path d="M60 50 Q67 45 75 49" fill="none" stroke={LINE} strokeWidth={2.8} strokeLinecap="round" />
          <Path d="M140 50 Q133 45 125 49" fill="none" stroke={LINE} strokeWidth={2.8} strokeLinecap="round" />
        </G>
      )}
      <MouthShape kind={mouth} />

      {!soaking && (
        <G>
          {/* paws */}
          <Ellipse cx={62} cy={148} rx={8} ry={12} fill={c.dark} stroke={LINE} strokeWidth={3} transform="rotate(28 62 148)" />
          <Ellipse cx={138} cy={148} rx={8} ry={12} fill={c.dark} stroke={LINE} strokeWidth={3} transform="rotate(-28 138 148)" />
          {/* feet */}
          <Ellipse cx={74} cy={186} rx={15} ry={7} fill={c.dark} stroke={LINE} strokeWidth={3} />
          <Ellipse cx={126} cy={186} rx={15} ry={7} fill={c.dark} stroke={LINE} strokeWidth={3} />
        </G>
      )}

      <AccessoryShape kind={accessory} />
    </Svg>
  );
});

/** Just the eyes, in the same 200x200 space, so they can blink/glide on the UI thread. */
export const MochiEyes = memo(function MochiEyes({ size, eyes }: { size: number; eyes: Eyes }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <EyesShape kind={eyes} />
    </Svg>
  );
});

function EyesShape({ kind }: { kind: Eyes }) {
  const L = 68;
  const R = 132;
  const Y = 66;
  switch (kind) {
    case 'happy':
      return (
        <G>
          <Path d={`M${L - 7} ${Y + 2} Q${L} ${Y - 6} ${L + 7} ${Y + 2}`} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
          <Path d={`M${R - 7} ${Y + 2} Q${R} ${Y - 6} ${R + 7} ${Y + 2}`} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
        </G>
      );
    case 'closed':
      return (
        <G>
          <Path d={`M${L - 7} ${Y} Q${L} ${Y + 5} ${L + 7} ${Y}`} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
          <Path d={`M${R - 7} ${Y} Q${R} ${Y + 5} ${R + 7} ${Y}`} fill="none" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
        </G>
      );
    case 'sad':
      return (
        <G>
          <Ellipse cx={L} cy={Y + 2} rx={4.6} ry={5} fill={INK} />
          <Ellipse cx={R} cy={Y + 2} rx={4.6} ry={5} fill={INK} />
          <Circle cx={L + 1.4} cy={Y} r={1.5} fill="#fff" />
          <Circle cx={R + 1.4} cy={Y} r={1.5} fill="#fff" />
        </G>
      );
    case 'wide':
      return (
        <G>
          <Circle cx={L} cy={Y} r={7} fill={INK} />
          <Circle cx={R} cy={Y} r={7} fill={INK} />
          <Circle cx={L + 2} cy={Y - 2.4} r={2.4} fill="#fff" />
          <Circle cx={R + 2} cy={Y - 2.4} r={2.4} fill="#fff" />
        </G>
      );
    case 'sparkle':
      return (
        <G>
          <Circle cx={L} cy={Y} r={7.4} fill={INK} />
          <Circle cx={R} cy={Y} r={7.4} fill={INK} />
          <Circle cx={L + 2.2} cy={Y - 2.6} r={2.8} fill="#fff" />
          <Circle cx={R + 2.2} cy={Y - 2.6} r={2.8} fill="#fff" />
          <Circle cx={L - 2.4} cy={Y + 2.6} r={1.4} fill="#fff" />
          <Circle cx={R - 2.4} cy={Y + 2.6} r={1.4} fill="#fff" />
        </G>
      );
    case 'calm': // the classic unbothered capybara look: heavy, half-closed lids
      return (
        <G>
          <Path d={`M${L - 5.6} ${Y - 0.6} L${L + 5.6} ${Y - 0.6} A5.6 5.2 0 0 1 ${L - 5.6} ${Y - 0.6} Z`} fill={INK} />
          <Path d={`M${R - 5.6} ${Y - 0.6} L${R + 5.6} ${Y - 0.6} A5.6 5.2 0 0 1 ${R - 5.6} ${Y - 0.6} Z`} fill={INK} />
          {/* relaxed lids: a soft arch that droops at the outer corners (content, not grumpy) */}
          <Path d={`M${L - 7} ${Y + 0.4} Q${L} ${Y - 2.8} ${L + 7} ${Y - 0.8}`} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
          <Path d={`M${R - 7} ${Y - 0.8} Q${R} ${Y - 2.8} ${R + 7} ${Y + 0.4}`} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
          <Circle cx={L + 2} cy={Y + 1.6} r={1.3} fill="#fff" />
          <Circle cx={R + 2} cy={Y + 1.6} r={1.3} fill="#fff" />
        </G>
      );
    case 'look': // glancing up (curious / thinking)
      return (
        <G>
          <Ellipse cx={L + 1} cy={Y - 1} rx={4.6} ry={5.2} fill={INK} />
          <Ellipse cx={R + 1} cy={Y - 1} rx={4.6} ry={5.2} fill={INK} />
          <Circle cx={L + 2.6} cy={Y - 3.6} r={1.6} fill="#fff" />
          <Circle cx={R + 2.6} cy={Y - 3.6} r={1.6} fill="#fff" />
        </G>
      );
    default:
      return (
        <G>
          <Ellipse cx={L} cy={Y} rx={4.8} ry={5.4} fill={INK} />
          <Ellipse cx={R} cy={Y} rx={4.8} ry={5.4} fill={INK} />
          <Circle cx={L + 1.5} cy={Y - 1.9} r={1.6} fill="#fff" />
          <Circle cx={R + 1.5} cy={Y - 1.9} r={1.6} fill="#fff" />
        </G>
      );
  }
}

function MouthShape({ kind }: { kind: Mouth }) {
  const stroke = { stroke: INK, strokeWidth: 2.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'open':
      return <Path d="M100 96 L100 100 M91 102 Q100 116 109 102 Z" fill="#7A3B2E" {...stroke} />;
    case 'grin':
      return <Path d="M100 96 L100 100 M89 101 Q100 112 111 101" fill="none" {...stroke} />;
    case 'flat':
      return <Path d="M100 96 L100 102 M95 105 L105 105" fill="none" {...stroke} />;
    case 'frown':
      return <Path d="M100 96 L100 102 M93 108 Q100 102 107 108" fill="none" {...stroke} />;
    case 'o':
      return (
        <G>
          <Path d="M100 95 L100 99" fill="none" {...stroke} />
          <Ellipse cx={100} cy={106} rx={4.4} ry={5} fill="#7A3B2E" stroke={INK} strokeWidth={2.4} />
        </G>
      );
    default:
      return <Path d="M100 96 L100 101 M93 104 Q100 109 107 104" fill="none" {...stroke} />;
  }
}

/** Accessories turn Mochi into the friends (Chef Capy, Sleepy Capy…). */
function AccessoryShape({ kind }: { kind: Accessory }) {
  const line = { stroke: LINE, strokeWidth: 3, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'chef':
      return (
        <G>
          <Rect x={70} y={30} width={60} height={16} rx={4} fill="#FFFFFF" {...line} />
          <Path d="M72 32 C60 22 70 6 86 12 C90 0 112 0 116 12 C132 6 142 22 128 32 Z" fill="#FFFFFF" {...line} />
        </G>
      );
    case 'nightcap':
      return (
        <G>
          <Path d="M62 46 C70 20 118 10 142 34 C150 42 156 30 160 22" fill="none" stroke={LINE} strokeWidth={3} />
          <Path d="M60 48 C64 18 120 6 146 34 L150 40 Q100 30 60 48 Z" fill="#A9C8F2" {...line} />
          <Path d="M74 30 L82 42 M96 22 L102 36 M118 22 L120 36" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />
          <Circle cx={160} cy={22} r={8} fill="#FFFFFF" {...line} />
        </G>
      );
    case 'headband':
      return (
        <G>
          <Path d="M38 62 Q100 44 162 62 L162 72 Q100 54 38 72 Z" fill="#FFFFFF" {...line} />
          <Path d="M40 66 Q100 49 160 66" fill="none" stroke="#E25B4B" strokeWidth={4} />
        </G>
      );
    case 'ninja':
      return (
        <G>
          <Path d="M36 80 Q100 70 164 80 L166 124 Q100 136 34 124 Z" fill="#2E3A5C" {...line} />
          <Path d="M160 84 L182 76 L178 92 Z" fill="#2E3A5C" {...line} />
        </G>
      );
    case 'helmet':
      return <Circle cx={100} cy={96} r={84} fill="#BFE6F5" opacity={0.28} stroke="#7FB8CF" strokeWidth={4} />;
    case 'glasses':
      return (
        <G>
          <Circle cx={68} cy={66} r={13} fill="#FFFFFF" fillOpacity={0.15} stroke={LINE} strokeWidth={3} />
          <Circle cx={132} cy={66} r={13} fill="#FFFFFF" fillOpacity={0.15} stroke={LINE} strokeWidth={3} />
          <Path d="M81 66 Q100 60 119 66" fill="none" stroke={LINE} strokeWidth={3} />
        </G>
      );
    case 'flower':
      return (
        <G>
          {[0, 72, 144, 216, 288].map((a) => (
            <Ellipse key={a} cx={150} cy={44} rx={6} ry={9} fill="#F7A8C4" stroke={LINE} strokeWidth={2} transform={`rotate(${a} 150 52) translate(0 -2)`} />
          ))}
          <Circle cx={150} cy={52} r={5} fill="#FFD36B" stroke={LINE} strokeWidth={2} />
        </G>
      );
    case 'scarf':
      return (
        <G>
          <Path d="M44 124 Q100 140 156 124 L158 138 Q100 154 42 138 Z" fill="#E86F5C" {...line} />
          <Path d="M128 138 L134 166 L118 166 L116 140 Z" fill="#E86F5C" {...line} />
        </G>
      );
    default:
      return null;
  }
}

/** The orange Mochi balances on his head (separate so it can bob). */
export function OrangeHat({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Circle cx={20} cy={24} r={13} fill="#FF9F43" stroke={LINE} strokeWidth={3} />
      <Path d="M20 12 C24 4 32 4 36 7 C31 12 25 13 20 12 Z" fill="#7BC47F" stroke={LINE} strokeWidth={2.4} strokeLinejoin="round" />
      <Circle cx={15} cy={20} r={3} fill="#FFD3A0" />
    </Svg>
  );
}
