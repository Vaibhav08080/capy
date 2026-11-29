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
      <Drawing id={baseId(id)} c={variantColor(id)} />
    </Svg>
  );
});

/** "ducky@pink" → "ducky" */
export function baseId(id: string) {
  return id.split('@')[0];
}

/** Colour variants: the part after "@" picks the main colour of the drawing. */
export const VARIANT_COLORS: Record<string, string> = {
  yellow: '#FFD84D', pink: '#F7A8C4', blue: '#8EC9F0', green: '#8FD6A0', red: '#E8584A', purple: '#B79CE8',
  orange: '#FF9F43', white: '#F4EFE8', black: '#4A4A55', gold: '#E8B830', teal: '#5CC3BD', brown: '#A87346',
};
function variantColor(id: string): string | undefined {
  const v = id.split('@')[1];
  return v ? VARIANT_COLORS[v] : undefined;
}

function Drawing({ id, c }: { id: string; c?: string }) {
  switch (id) {
    // ── nature ──
    case 'wildflowers':
      return (
        <G>
          <Path d="M24 60 C26 50 24 42 22 34 M32 60 L32 30 M40 60 C38 50 40 42 44 36" fill="none" stroke="#4E8F44" strokeWidth={2.2} strokeLinecap="round" />
          <Path d="M28 60 C24 52 20 50 16 50 C20 54 24 58 28 60 Z M36 60 C40 52 44 50 48 50 C44 54 40 58 36 60 Z" fill="#8FD6A0" {...s} strokeWidth={1.6} />
          <Circle cx={22} cy={32} r={4} fill={c ?? '#F7A8C4'} {...s} strokeWidth={1.6} />
          <Circle cx={32} cy={27} r={4} fill="#FFD84D" {...s} strokeWidth={1.6} />
          <Circle cx={44} cy={34} r={4} fill={c ?? '#B79CE8'} {...s} strokeWidth={1.6} />
        </G>
      );
    case 'tallgrass':
      return (
        <Path
          d="M14 60 C18 48 20 38 18 26 C24 36 26 46 26 60 M24 60 C26 46 30 34 34 22 C36 36 34 48 32 60 M30 60 C34 48 40 40 48 32 C46 44 42 52 40 60 M38 60 C42 52 48 48 54 46 C52 52 48 56 46 60"
          fill={c ?? '#C9A46A'}
          {...s}
          strokeWidth={1.8}
        />
      );
    case 'bush':
      return (
        <G>
          <Circle cx={22} cy={48} r={11} fill={c ?? '#6DBE6A'} {...s} />
          <Circle cx={42} cy={48} r={11} fill={c ?? '#6DBE6A'} {...s} />
          <Circle cx={32} cy={40} r={13} fill={c ?? '#7FCC74'} {...s} />
          <Circle cx={28} cy={38} r={1.6} fill="#E8584A" />
          <Circle cx={38} cy={44} r={1.6} fill="#E8584A" />
        </G>
      );
    case 'sunflower':
      return (
        <G>
          <Path d="M32 60 L32 30" stroke="#4E8F44" strokeWidth={3} strokeLinecap="round" />
          <Path d="M32 48 C24 46 22 40 22 38 C28 38 32 42 32 48 Z" fill="#8FD6A0" {...s} strokeWidth={1.6} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
            <Ellipse key={a} cx={32} cy={14} rx={4} ry={7} fill={c ?? '#FFD84D'} {...s} strokeWidth={1.4} transform={`rotate(${a} 32 24)`} />
          ))}
          <Circle cx={32} cy={24} r={6} fill="#8E5C3A" {...s} />
        </G>
      );
    case 'cactus':
      return (
        <G>
          <Rect x={26} y={20} width={12} height={40} rx={6} fill="#6DBE6A" {...s} />
          <Path d="M26 40 L20 40 C17 40 16 38 16 35 L16 28 C16 25 20 25 20 28 L20 34 L26 34" fill="#6DBE6A" {...s} />
          <Path d="M38 36 L44 36 C47 36 48 34 48 31 L48 24 C48 21 44 21 44 24 L44 30 L38 30" fill="#6DBE6A" {...s} />
          <Circle cx={32} cy={18} r={3.5} fill={c ?? '#F7A8C4'} {...s} strokeWidth={1.4} />
        </G>
      );
    case 'pumpkin':
      return (
        <G>
          <Ellipse cx={24} cy={50} rx={10} ry={9} fill={c ?? '#FF9F43'} {...s} />
          <Ellipse cx={40} cy={50} rx={10} ry={9} fill={c ?? '#FF9F43'} {...s} />
          <Ellipse cx={32} cy={48} rx={10} ry={11} fill={c ?? '#FFB36B'} {...s} />
          <Path d="M32 37 C32 33 34 30 37 29" fill="none" stroke="#4E8F44" strokeWidth={2.6} strokeLinecap="round" />
        </G>
      );
    case 'rockarch':
      return (
        <Path
          d="M8 60 L10 34 C12 22 22 14 32 14 C44 14 54 22 56 34 L58 60 L46 60 L44 40 C42 32 38 28 32 28 C26 28 22 32 20 40 L18 60 Z"
          fill={c ?? '#E3A070'}
          {...s}
        />
      );

    // ── cozy ──
    case 'rubberring':
      return (
        <G>
          <Ellipse cx={32} cy={48} rx={22} ry={11} fill={c ?? '#FFD84D'} {...s} />
          <Ellipse cx={32} cy={46} rx={10} ry={4.5} fill="#9EE6E0" {...s} strokeWidth={1.8} />
          <Path d="M14 44 C16 40 20 38 24 38" fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" />
        </G>
      );
    case 'lifebuoy':
      return (
        <G>
          <Circle cx={32} cy={38} r={20} fill={c ?? '#E8584A'} {...s} />
          <Path d="M32 18 L32 28 M32 48 L32 58 M12 38 L22 38 M42 38 L52 38" stroke="#FFFFFF" strokeWidth={7} />
          <Circle cx={32} cy={38} r={20} fill="none" {...s} />
          <Circle cx={32} cy={38} r={9} fill="#F5DFAE" {...s} />
        </G>
      );
    case 'sunlounger':
      return (
        <G>
          <Path d="M10 58 L16 46 M50 58 L46 46" {...s} />
          <Path d="M12 46 L44 46 L54 30 L50 28 L42 42 L12 42 Z" fill={c ?? '#8EC9F0'} {...s} />
          <Path d="M14 44 L42 44" stroke="#FFFFFF" strokeWidth={1.6} />
        </G>
      );
    case 'umbrella':
      return (
        <G>
          <Path d="M32 22 L34 60" {...s} strokeWidth={2.6} />
          <Path d="M8 26 C12 12 52 12 56 26 Z" fill={c ?? '#E8584A'} {...s} />
          <Path d="M20 26 C22 18 26 14 32 14 C38 14 42 18 44 26 Z" fill="#FFFFFF" {...s} strokeWidth={1.6} />
          <Path d="M28 26 C29 20 30 16 32 14 C34 16 35 20 36 26 Z" fill={c ?? '#E8584A'} {...s} strokeWidth={1.4} />
        </G>
      );
    case 'picnic':
      return (
        <G>
          <Path d="M8 54 L20 42 L58 42 L48 56 Z" fill={c ?? '#E8584A'} {...s} />
          <Path d="M17 45 L53 45 M13 49 L51 49 M28 42 L22 56 M40 42 L36 56" stroke="#FFFFFF" strokeWidth={2} />
          <Path d="M8 54 L20 42 L58 42 L48 56 Z" fill="none" {...s} />
          <Circle cx={40} cy={44} r={4} fill="#FF9F43" {...s} strokeWidth={1.4} />
        </G>
      );
    case 'cooler':
      return (
        <G>
          <Rect x={14} y={34} width={36} height={24} rx={3} fill={c ?? '#8EC9F0'} {...s} />
          <Rect x={12} y={28} width={40} height={8} rx={3} fill="#FFFFFF" {...s} />
          <Path d="M24 28 L24 22 L40 22 L40 28" fill="none" {...s} />
        </G>
      );
    case 'bench':
      return (
        <G>
          <Rect x={10} y={36} width={44} height={6} rx={1.5} fill={c ?? '#C9935C'} {...s} />
          <Rect x={10} y={26} width={44} height={5} rx={1.5} fill={c ?? '#C9935C'} {...s} />
          <Path d="M14 42 L14 58 M50 42 L50 58 M14 31 L14 36 M50 31 L50 36" {...s} strokeWidth={2.6} />
        </G>
      );
    case 'windbreak':
      return (
        <G>
          <Path d="M10 22 L10 60 M54 22 L54 60" {...s} strokeWidth={2.6} />
          <Path d="M10 24 C20 20 26 28 32 24 C38 20 44 28 54 24 L54 52 C44 56 38 48 32 52 C26 56 20 48 10 52 Z" fill={c ?? '#8EC9F0'} {...s} />
          <Path d="M10 34 C20 30 26 38 32 34 C38 30 44 38 54 34 L54 42 C44 46 38 38 32 42 C26 46 20 38 10 42 Z" fill="#FFD84D" />
        </G>
      );
    case 'sandcastle':
      return (
        <G>
          <Path d="M10 60 L10 40 L16 40 L16 36 L20 36 L20 40 L26 40 L26 28 L30 28 L30 24 L34 24 L34 28 L38 28 L38 40 L44 40 L44 36 L48 36 L48 40 L54 40 L54 60 Z" fill="#F5DFAE" {...s} />
          <Path d="M28 60 L28 50 C28 46 36 46 36 50 L36 60" fill="#D9B27A" {...s} />
          <Path d="M32 24 L32 14 L40 17 L32 20" fill={c ?? '#E8584A'} {...s} strokeWidth={1.6} />
        </G>
      );
    case 'wishingwell':
      return (
        <G>
          <Path d="M12 60 L12 42 L52 42 L52 60 Z" fill="#B9B2A8" {...s} />
          <Path d="M12 50 L52 50 M24 42 L24 50 M38 42 L38 50 M18 50 L18 60 M32 50 L32 60 M44 50 L44 60" {...s} strokeWidth={1.6} />
          <Path d="M16 42 L16 18 M48 42 L48 18" {...s} strokeWidth={2.6} />
          <Path d="M8 20 L32 8 L56 20 Z" fill={c ?? '#C9563F'} {...s} />
          <Path d="M32 18 L32 30" {...s} strokeWidth={1.4} />
          <Rect x={28} y={30} width={8} height={7} rx={1} fill="#A87346" {...s} strokeWidth={1.4} />
        </G>
      );
    case 'signpost':
      return (
        <G>
          <Path d="M32 22 L32 60" {...s} strokeWidth={3} />
          <Path d="M14 22 L46 22 L52 28 L46 34 L14 34 Z" fill={c ?? '#E3B57E'} {...s} />
          <Path d="M20 28 L38 28" {...s} strokeWidth={1.6} />
        </G>
      );
    case 'watertrough':
      return (
        <G>
          <Path d="M8 40 L56 40 L50 58 L14 58 Z" fill="#C9935C" {...s} />
          <Path d="M12 42 L52 42 L50 46 L14 46 Z" fill="#8EC9F0" />
        </G>
      );
    case 'fishtrap':
      return (
        <G>
          <Path d="M20 60 L26 22 L38 22 L44 60 Z" fill="#E3B57E" {...s} />
          <Ellipse cx={32} cy={22} rx={6} ry={2.5} fill="#C9935C" {...s} strokeWidth={1.6} />
          <Path d="M24 34 L40 34 M22 46 L42 46 M28 22 L26 60 M36 22 L38 60" stroke="#8E5C3A" strokeWidth={1.4} />
        </G>
      );
    case 'shovel':
      return (
        <G>
          <Path d="M40 10 L28 44" {...s} strokeWidth={3} />
          <Path d="M36 10 L44 10 L42 16 Z" fill={c ?? '#E8584A'} {...s} strokeWidth={1.6} />
          <Path d="M20 42 L34 46 L30 60 C24 60 18 54 20 42 Z" fill="#B9B2A8" {...s} />
        </G>
      );
    case 'scarecrow':
      return (
        <G>
          <Path d="M32 26 L32 60 M12 34 L52 34" {...s} strokeWidth={2.6} />
          <Path d="M22 34 L42 34 L40 50 L24 50 Z" fill={c ?? '#E8584A'} {...s} />
          <Circle cx={32} cy={22} r={7} fill="#F5DFAE" {...s} />
          <Path d="M22 16 L42 16 L38 12 L26 12 Z" fill="#C9935C" {...s} strokeWidth={1.6} />
          <Circle cx={29} cy={22} r={1.2} fill="#3B2F2A" />
          <Circle cx={35} cy={22} r={1.2} fill="#3B2F2A" />
        </G>
      );
    case 'chickencoop':
      return (
        <G>
          <Path d="M12 60 L12 32 L52 32 L52 60 Z" fill={c ?? '#E8584A'} {...s} />
          <Path d="M8 34 L32 16 L56 34 Z" fill="#B9B2A8" {...s} />
          <Path d="M26 60 L26 44 L38 44 L38 60" fill="#FFFFFF" {...s} />
          <Path d="M38 60 L46 66" {...s} strokeWidth={1.6} />
          <Circle cx={20} cy={40} r={3} fill="#FFFFFF" {...s} strokeWidth={1.4} />
        </G>
      );

    // ── critters ──
    case 'crab':
      return (
        <G>
          <Ellipse cx={32} cy={48} rx={14} ry={9} fill={c ?? '#E8584A'} {...s} />
          <Path d="M18 46 L10 40 M46 46 L54 40 M22 54 L16 58 M42 54 L48 58" {...s} />
          <Circle cx={10} cy={36} r={5} fill={c ?? '#E8584A'} {...s} />
          <Circle cx={54} cy={36} r={5} fill={c ?? '#E8584A'} {...s} />
          <Path d="M27 40 L27 34 M37 40 L37 34" {...s} strokeWidth={1.6} />
          <Circle cx={27} cy={33} r={2} fill="#FFFFFF" {...s} strokeWidth={1.2} />
          <Circle cx={37} cy={33} r={2} fill="#FFFFFF" {...s} strokeWidth={1.2} />
        </G>
      );
    case 'seagull':
      return (
        <G>
          <Ellipse cx={30} cy={44} rx={14} ry={10} fill="#FFFFFF" {...s} />
          <Path d="M18 42 C20 36 30 36 36 40 L30 46 Z" fill="#B9B2A8" {...s} strokeWidth={1.6} />
          <Circle cx={42} cy={32} r={7} fill="#FFFFFF" {...s} />
          <Path d="M48 32 L56 34 L48 36 Z" fill="#FFD84D" {...s} strokeWidth={1.4} />
          <Circle cx={43} cy={30} r={1.4} fill="#3B2F2A" />
          <Path d="M28 54 L28 60 M34 54 L34 60" stroke="#FF9F43" strokeWidth={2.4} strokeLinecap="round" />
        </G>
      );
    case 'snail':
      return (
        <G>
          <Path d="M10 58 L46 58 C50 58 52 54 50 50 L44 50" fill="#F5DFAE" {...s} />
          <Circle cx={30} cy={44} r={12} fill={c ?? '#E3B57E'} {...s} />
          <Path d="M30 44 C30 40 36 40 36 44 C36 50 26 50 26 44 C26 38 38 36 40 44" fill="none" {...s} strokeWidth={1.6} />
          <Path d="M48 50 L50 40 M52 50 L56 42" {...s} strokeWidth={1.6} />
        </G>
      );
    case 'chick':
      return (
        <G>
          <Circle cx={32} cy={44} r={14} fill={c ?? '#FFD84D'} {...s} />
          <Path d="M40 40 L46 42 L40 44 Z" fill="#FF9F43" {...s} strokeWidth={1.4} />
          <Circle cx={36} cy={38} r={1.6} fill="#3B2F2A" />
          <Path d="M24 46 C26 42 30 42 30 46" fill="none" {...s} strokeWidth={1.6} />
          <Path d="M28 58 L28 62 M36 58 L36 62" stroke="#FF9F43" strokeWidth={2.2} strokeLinecap="round" />
        </G>
      );
    case 'flamingo':
      return (
        <G>
          <Path d="M30 58 L30 44 M34 58 L34 44" stroke={c ?? '#F7A8C4'} strokeWidth={2.4} />
          <Ellipse cx={30} cy={40} rx={12} ry={7} fill={c ?? '#F7A8C4'} {...s} />
          <Path d="M38 38 C44 30 40 22 38 18 C36 14 40 10 44 12" fill="none" stroke={c ?? '#F7A8C4'} strokeWidth={4} strokeLinecap="round" />
          <Path d="M44 12 L50 16 L46 18 Z" fill="#3B2F2A" />
        </G>
      );

    // ── landmarks ──
    case 'lighthouse':
      return (
        <G>
          <Path d="M22 60 L26 16 L38 16 L42 60 Z" fill="#FFFFFF" {...s} />
          <Path d="M23.5 44 L40.5 44 L41.5 52 L22.5 52 Z M25 28 L39 28 L39.6 36 L24.4 36 Z" fill={c ?? '#E8584A'} />
          <Path d="M22 60 L26 16 L38 16 L42 60 Z" fill="none" {...s} />
          <Rect x={24} y={8} width={16} height={8} fill="#FFD84D" {...s} />
          <Path d="M22 8 L32 2 L42 8 Z" fill={c ?? '#E8584A'} {...s} />
        </G>
      );
    case 'windmill':
      return (
        <G>
          <Path d="M22 60 L26 26 L38 26 L42 60 Z" fill="#F4EFE8" {...s} />
          <Path d="M28 60 L28 50 C28 46 36 46 36 50 L36 60" fill="#C9935C" {...s} />
          <Path d="M20 28 L32 18 L44 28 Z" fill={c ?? '#C9563F'} {...s} />
          <Path d="M32 22 L12 8 M32 22 L52 8 M32 22 L14 38 M32 22 L50 38" stroke="#8E5C3A" strokeWidth={4} strokeLinecap="round" />
          <Circle cx={32} cy={22} r={3} fill="#5E3D22" />
        </G>
      );
    case 'balloon':
      return (
        <G>
          <Circle cx={32} cy={22} r={18} fill={c ?? '#E8584A'} {...s} />
          <Path d="M32 4 C24 12 24 32 32 40 C40 32 40 12 32 4" fill="#FFD84D" {...s} strokeWidth={1.6} />
          <Path d="M20 34 L26 48 M44 34 L38 48" {...s} strokeWidth={1.4} />
          <Rect x={25} y={48} width={14} height={10} rx={2} fill="#C9935C" {...s} />
        </G>
      );
    case 'capystatue':
      return (
        <G>
          <Rect x={12} y={50} width={40} height={10} rx={1.5} fill="#D8D2C8" {...s} />
          <Path d="M16 50 C14 40 18 30 28 28 C34 20 46 20 48 30 C52 36 50 46 48 50 Z" fill={c ?? '#F4EFE8'} {...s} />
          <Ellipse cx={46} cy={34} rx={6} ry={5} fill="#E6E0D6" {...s} strokeWidth={1.6} />
          <Circle cx={36} cy={22} r={2.6} fill={c ?? '#F4EFE8'} {...s} strokeWidth={1.4} />
          <Path d="M38 30 C39 31.5 41 31.5 42 30" fill="none" {...s} strokeWidth={1.4} />
          <Circle cx={42} cy={16} r={5} fill="#E8B830" {...s} strokeWidth={1.6} />
          <Path d="M24 50 L24 44 M34 50 L34 44" {...s} strokeWidth={1.6} />
        </G>
      );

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
          <Circle cx={22} cy={28} r={12} fill={c ?? '#F7B6CD'} {...s} />
          <Circle cx={40} cy={24} r={13} fill={c ?? '#F9C4D6'} {...s} />
          <Circle cx={32} cy={16} r={10} fill={c ?? '#FBD3E0'} {...s} opacity={c ? 0.9 : 1} />
          <Circle cx={48} cy={36} r={8} fill={c ?? '#F7B6CD'} {...s} />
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
          <Ellipse cx={30} cy={46} rx={15} ry={9} fill={c ?? '#FFD84D'} {...s} />
          <Circle cx={40} cy={34} r={8} fill={c ?? '#FFD84D'} {...s} />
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
