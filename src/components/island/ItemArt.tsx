/**
 * Decorations, drawn in the same outline style as Mochi (64 x 64 viewBox,
 * dark-brown outline, flat warm colours). The bottom of each drawing (y≈60)
 * is where it touches the ground.
 */
import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

const L = '#5E3D22'; // outline
const s = { stroke: L, strokeWidth: 2.4, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

export const ItemArt = memo(function ItemArt({ id, size, flipped }: { id: string; size: number; flipped?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" style={flipped ? { transform: [{ scaleX: -1 }] } : undefined}>
      <Ellipse cx={32} cy={60} rx={18} ry={3.5} fill="#3B2F2A" opacity={0.15} />
      <Drawing id={id} />
    </Svg>
  );
});

function Drawing({ id }: { id: string }) {
  switch (id) {
    // ── found objects (gifts from Mochi) ──
    case 'flatrock':
      return <Ellipse cx={32} cy={54} rx={20} ry={6} fill="#B9B2A8" {...s} />;
    case 'shell':
      return (
        <G>
          <Path d="M18 56 C18 36 46 36 46 56 Z" fill="#FFD9C9" {...s} />
          <Path d="M32 56 L32 42 M25 56 L28 44 M39 56 L36 44" fill="none" {...s} strokeWidth={1.8} />
        </G>
      );
    case 'seaglass':
      return (
        <G>
          <Path d="M20 54 L26 42 L40 40 L46 50 L38 58 L24 58 Z" fill="#8FD6A0" fillOpacity={0.85} {...s} />
          <Path d="M28 46 L34 45" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" />
        </G>
      );
    case 'sock':
      return <Path d="M26 22 L38 22 L38 44 C38 50 44 50 48 52 C52 54 50 60 44 60 L30 60 C26 60 26 56 26 52 Z" fill="#F0A6B5" {...s} />;
    case 'crown':
      return (
        <G>
          <Path d="M16 54 L20 36 L28 46 L32 32 L36 46 L44 36 L48 54 Z" fill="#9BD27F" {...s} />
          <Circle cx={32} cy={30} r={3} fill="#FFD84D" {...s} strokeWidth={1.6} />
        </G>
      );
    case 'bottle':
      return (
        <G>
          <Path d="M22 50 C20 42 30 38 40 40 L46 36 L50 40 L46 44 C48 52 38 58 30 56 C26 55 23 53 22 50 Z" fill="#BFE8F2" fillOpacity={0.9} {...s} />
          <Rect x={28} y={44} width={12} height={6} rx={1} fill="#FFF3D6" {...s} strokeWidth={1.4} />
        </G>
      );
    case 'palm':
      return (
        <G>
          <Path d="M30 60 C28 46 30 34 36 22 L40 23 C35 35 34 47 35 60 Z" fill="#B07A4A" {...s} />
          <Path d="M33 30 L38 31 M31 40 L36 41 M31 50 L35 50" stroke={L} strokeWidth={1.6} />
          <Path d="M38 22 C30 12 18 14 12 22 C20 20 28 21 38 22 Z" fill="#6DBE6A" {...s} />
          <Path d="M38 22 C44 10 56 10 60 18 C52 17 45 19 38 22 Z" fill="#6DBE6A" {...s} />
          <Path d="M38 22 C34 26 26 32 24 40 C30 34 34 29 38 22 Z" fill="#58A957" {...s} />
          <Path d="M38 22 C46 24 54 30 56 38 C50 32 44 27 38 22 Z" fill="#58A957" {...s} />
          <Path d="M38 22 C38 12 42 6 48 4 C44 10 41 15 38 22 Z" fill="#7FCC74" {...s} />
          <Circle cx={36} cy={24} r={3} fill="#8B5A37" {...s} />
        </G>
      );
    case 'flowers':
      return (
        <G>
          <Rect x={10} y={44} width={44} height={14} rx={4} fill="#A87346" {...s} />
          <Path d="M14 44 C14 34 50 34 50 44 Z" fill="#6DBE6A" {...s} />
          {[
            [18, 38, '#F7A8C4'],
            [28, 34, '#FFD36B'],
            [38, 37, '#F49A8E'],
            [46, 40, '#F7A8C4'],
            [24, 42, '#B8A6F2'],
          ].map(([x, y, c], i) => (
            <G key={i}>
              <Circle cx={x as number} cy={y as number} r={4.4} fill={c as string} {...s} strokeWidth={1.8} />
              <Circle cx={x as number} cy={y as number} r={1.4} fill="#FFF3C4" />
            </G>
          ))}
        </G>
      );
    case 'mushroom':
      return (
        <G>
          <Path d="M26 60 L27 42 L37 42 L38 60 Z" fill="#FFF3DD" {...s} />
          <Path d="M12 44 C12 26 52 26 52 44 Z" fill="#E86F5C" {...s} />
          <Circle cx={24} cy={36} r={3} fill="#FFF3DD" />
          <Circle cx={36} cy={33} r={4} fill="#FFF3DD" />
          <Circle cx={44} cy={40} r={2.4} fill="#FFF3DD" />
        </G>
      );
    case 'lantern':
      return (
        <G>
          <Rect x={22} y={52} width={20} height={7} rx={2} fill="#B9B2A8" {...s} />
          <Rect x={28} y={38} width={8} height={14} fill="#C9C2B8" {...s} />
          <Rect x={20} y={24} width={24} height={15} rx={3} fill="#FFE1A3" {...s} />
          <Rect x={26} y={28} width={12} height={8} rx={1} fill="#FFB84D" />
          <Path d="M14 25 L32 12 L50 25 Z" fill="#9E968C" {...s} />
          <Circle cx={32} cy={10} r={2.6} fill="#9E968C" {...s} />
        </G>
      );
    case 'sakura':
      return (
        <G>
          <Path d="M29 60 C30 50 28 44 24 38 L28 36 C32 42 34 48 35 60 Z" fill="#8E5C3A" {...s} />
          <Path d="M33 46 C38 42 42 40 46 40" fill="none" {...s} />
          <Circle cx={22} cy={28} r={12} fill="#F7B6CD" {...s} />
          <Circle cx={40} cy={24} r={13} fill="#F9C4D6" {...s} />
          <Circle cx={32} cy={16} r={10} fill="#FBD3E0" {...s} />
          <Circle cx={48} cy={36} r={8} fill="#F7B6CD" {...s} />
          <Circle cx={28} cy={22} r={1.6} fill="#E87FA3" />
          <Circle cx={42} cy={28} r={1.6} fill="#E87FA3" />
          <Circle cx={34} cy={13} r={1.4} fill="#E87FA3" />
        </G>
      );
    case 'bamboo':
      return (
        <G>
          {[18, 30, 42].map((x, i) => (
            <G key={x}>
              <Rect x={x} y={14 + i * 4} width={7} height={46 - i * 4} rx={3} fill="#8FCB6F" {...s} />
              <Path d={`M${x} ${28 + i * 3} L${x + 7} ${28 + i * 3} M${x} ${44} L${x + 7} ${44}`} stroke={L} strokeWidth={1.8} />
              <Path d={`M${x + 6} ${20 + i * 4} C${x + 14} ${16 + i * 4} ${x + 16} ${20 + i * 4} ${x + 18} ${22 + i * 4} C${x + 12} ${24 + i * 4} ${x + 8} ${23 + i * 4} ${x + 6} ${20 + i * 4} Z`} fill="#6DBE6A" {...s} strokeWidth={1.8} />
            </G>
          ))}
        </G>
      );
    case 'ducky':
      return (
        <G>
          <Ellipse cx={32} cy={52} rx={22} ry={7} fill="#9EE6E0" {...s} />
          <Ellipse cx={30} cy={46} rx={15} ry={9} fill="#FFD84D" {...s} />
          <Circle cx={40} cy={34} r={8} fill="#FFD84D" {...s} />
          <Path d="M46 34 L54 36 L46 38 Z" fill="#FF9F43" {...s} />
          <Circle cx={41} cy={32} r={1.6} fill="#2A1E17" />
          <Path d="M22 44 C26 40 30 42 32 46" fill="none" {...s} />
        </G>
      );
    case 'teaset':
      return (
        <G>
          <Rect x={8} y={50} width={48} height={8} rx={3} fill="#C9A27A" {...s} />
          <Path d="M18 50 C14 40 20 32 28 32 C36 32 42 40 38 50 Z" fill="#7FB8A4" {...s} />
          <Path d="M38 40 C44 38 46 42 42 46" fill="none" {...s} />
          <Path d="M18 38 L12 34" {...s} />
          <Rect x={24} y={28} width={8} height={4} rx={2} fill="#7FB8A4" {...s} />
          <Path d="M44 50 L45 44 L53 44 L54 50 Z" fill="#FFFFFF" {...s} />
          <Path d="M28 24 C26 20 30 18 28 14" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
        </G>
      );
    case 'campfire':
      return (
        <G>
          <Path d="M14 56 L50 46 M14 46 L50 56" stroke="#8E5C3A" strokeWidth={6} strokeLinecap="round" />
          <Path d="M14 56 L50 46 M14 46 L50 56" stroke={L} strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
          <Path d="M32 50 C20 46 22 32 30 22 C30 30 36 30 34 20 C44 28 46 46 32 50 Z" fill="#FF9F43" {...s} />
          <Path d="M32 49 C26 46 27 38 31 34 C32 39 36 39 35 34 C39 40 38 47 32 49 Z" fill="#FFD84D" />
          {[10, 18, 46, 54].map((x) => (
            <Circle key={x} cx={x} cy={58} r={3.2} fill="#B9B2A8" {...s} strokeWidth={1.6} />
          ))}
        </G>
      );
    case 'tent':
      return (
        <G>
          <Path d="M6 58 L32 14 L58 58 Z" fill="#F2C46D" {...s} />
          <Path d="M32 14 L22 58 L42 58 Z" fill="#E8A94A" {...s} />
          <Path d="M32 30 L26 58 L38 58 Z" fill="#7A4D2E" />
          <Path d="M32 14 L32 8 L40 11 L32 13" fill="#E86F5C" {...s} strokeWidth={1.8} />
        </G>
      );
    case 'frog':
      return (
        <G>
          <Ellipse cx={32} cy={54} rx={24} ry={7} fill="#6DBE6A" {...s} />
          <Path d="M32 54 L44 48" stroke={L} strokeWidth={1.6} />
          <Ellipse cx={32} cy={44} rx={13} ry={9} fill="#8BD47A" {...s} />
          <Circle cx={25} cy={36} r={5} fill="#8BD47A" {...s} />
          <Circle cx={39} cy={36} r={5} fill="#8BD47A" {...s} />
          <Path d="M23 36 Q25 38 27 36 M37 36 Q39 38 41 36" fill="none" stroke="#2A1E17" strokeWidth={1.6} strokeLinecap="round" />
          <Path d="M28 46 Q32 48 36 46" fill="none" stroke="#2A1E17" strokeWidth={1.6} strokeLinecap="round" />
          <Ellipse cx={22} cy={44} rx={3} ry={2} fill="#F29C97" opacity={0.6} />
          <Ellipse cx={42} cy={44} rx={3} ry={2} fill="#F29C97" opacity={0.6} />
        </G>
      );
    case 'turtle':
      return (
        <G>
          <Ellipse cx={14} cy={52} rx={6} ry={5} fill="#9BD27F" {...s} />
          <Ellipse cx={22} cy={57} rx={4} ry={3} fill="#9BD27F" {...s} />
          <Ellipse cx={44} cy={57} rx={4} ry={3} fill="#9BD27F" {...s} />
          <Path d="M18 54 C18 34 50 34 50 54 Z" fill="#7A9E5A" {...s} />
          <Path d="M26 44 L34 40 L42 44 L38 52 L30 52 Z" fill="#A7C77E" {...s} strokeWidth={1.8} />
          <Circle cx={12} cy={51} r={1.2} fill="#2A1E17" />
        </G>
      );
    case 'torii':
      return (
        <G>
          <Rect x={14} y={22} width={6} height={38} fill="#E2533E" {...s} />
          <Rect x={44} y={22} width={6} height={38} fill="#E2533E" {...s} />
          <Path d="M4 12 Q32 18 60 12 L58 20 Q32 25 6 20 Z" fill="#E2533E" {...s} />
          <Rect x={8} y={24} width={48} height={5} fill="#E2533E" {...s} />
          <Rect x={29} y={20} width={6} height={9} fill="#3B2F2A" />
        </G>
      );
    case 'hut':
      return (
        <G>
          <Rect x={12} y={34} width={40} height={24} fill="#C9935C" {...s} />
          <Path d="M12 40 L52 40 M12 47 L52 47 M12 53 L52 53" stroke={L} strokeWidth={1.2} opacity={0.6} />
          <Rect x={27} y={42} width={10} height={16} rx={2} fill="#7A4D2E" {...s} />
          <Path d="M4 36 L32 8 L60 36 Z" fill="#E8C46A" {...s} />
          <Path d="M10 32 L32 12 L54 32" fill="none" stroke="#C9A04A" strokeWidth={2} />
          <Rect x={40} y={40} width={8} height={7} fill="#FFE1A3" {...s} strokeWidth={1.8} />
        </G>
      );
    case 'sailboat':
      return (
        <G>
          <Path d="M8 46 L56 46 L48 56 L16 56 Z" fill="#C9935C" {...s} />
          <Rect x={31} y={8} width={3} height={38} fill="#8E5C3A" {...s} strokeWidth={1.6} />
          <Path d="M34 10 L54 42 L34 42 Z" fill="#FFFFFF" {...s} />
          <Path d="M30 16 L14 42 L30 42 Z" fill="#FFB0A0" {...s} />
          <Path d="M34 8 L42 11 L34 14" fill="#E86F5C" {...s} strokeWidth={1.6} />
        </G>
      );
    case 'hammock':
      return (
        <G>
          <Rect x={8} y={20} width={5} height={40} fill="#B07A4A" {...s} />
          <Rect x={51} y={20} width={5} height={40} fill="#B07A4A" {...s} />
          <Path d="M12 26 C18 48 46 48 52 26" fill="#F7E2B5" {...s} />
          <Path d="M16 34 C24 42 40 42 48 34" fill="none" stroke="#E86F5C" strokeWidth={2.4} />
          <Path d="M14 30 C22 40 42 40 50 30" fill="none" stroke="#5CC8C2" strokeWidth={2.4} />
        </G>
      );
    default:
      return <Circle cx={32} cy={40} r={14} fill="#FFD36B" {...s} />;
  }
}
