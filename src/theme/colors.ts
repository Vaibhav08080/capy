import { isDark } from './mode';

/**
 * Palette (60 / 30 / 10):
 *   60% cream + sand   → backgrounds
 *   30% wood + teal    → structure, focus
 *   10% orange         → ONLY rewards and the main button
 * Missed things are grey, never red.
 */
const light = {
  background: '#FFF8F1',
  sand: '#F5E6C8',
  sandDeep: '#EAD7B5',
  cream: '#FFFBF3',
  creamLow: '#FFF2DB',
  creamMid: '#FCECCE',
  white: '#FFFFFF',
  /** Raised surfaces: speech bubbles, the selected segment (white in light mode). */
  surface: '#FFFFFF',

  text: '#3B2F2A',
  textMuted: '#6B5A4F',
  textSoft: '#7A6B60', // 4.5:1 on background
  border: '#DCC8AE',

  brown: '#A47551',
  brownDark: '#7C5331',
  brownDeep: '#5E3D22',

  orange: '#EB8A2F', // main button + rewards
  orangeLip: '#C46A16',
  orangeSoft: '#FFE3C7',
  orangeText: '#A35010', // orange text, 4.9:1 on cream
  onOrange: '#3B2F2A', // text/icons on an orange button (5:1)

  teal: '#5CC8C2',
  tealDark: '#0F7F79',
  tealSoft: '#DDF4F2',
  green: '#3E9A4A', // white check on it passes contrast
  greenSoft: '#E4F4E5',
};

/** Cozy night palette: warm browns instead of black, same orange. */
const dark: typeof light = {
  background: '#1D1916',
  sand: '#3A3029',
  sandDeep: '#4A3D33',
  cream: '#272120',
  creamLow: '#2D2622',
  creamMid: '#383029',
  white: '#FFFFFF',
  surface: '#3A312B',

  text: '#F4E9DC',
  textMuted: '#CDBDAA',
  textSoft: '#AE9C8A',
  border: '#463A31',

  brown: '#C9935C',
  brownDark: '#C9935C',
  brownDeep: '#8E5C3A',

  orange: '#EB8A2F',
  orangeLip: '#B3601A',
  orangeSoft: '#4A3420',
  orangeText: '#FFB36B',
  onOrange: '#3B2F2A',

  teal: '#5CC8C2',
  tealDark: '#3DB4AC',
  tealSoft: '#1F3A38',
  green: '#4FB35C',
  greenSoft: '#22362A',
};

export const colors = isDark ? dark : light;

export type ColorName = keyof typeof colors;
export { isDark };
