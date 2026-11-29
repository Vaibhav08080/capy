/**
 * Colour palette — taken straight from the Stitch DESIGN.md.
 *
 * Rule of thumb:
 *  - brown   → structure, primary actions
 *  - orange  → currency, streaks, celebration
 *  - teal    → focus / water / calm
 *  - green   → completed habits, XP
 */
export const colors = {
  // Backgrounds
  background: '#FFF8F1',
  sand: '#F5E6C8',
  sandDeep: '#EAD7B5', // progress-bar tracks
  cream: '#FFFBF3', // card surface
  creamLow: '#FFF2DB',
  creamMid: '#FCECCE',
  white: '#FFFFFF',

  // Text
  text: '#3B2F2A', // "Espresso Bean" — replaces black everywhere
  textMuted: '#51443C',
  textSoft: '#83746B',
  border: '#D5C3B8',

  // Brand
  brown: '#A47551',
  brownDark: '#7C5331',
  brownDeep: '#5E3D22',
  orange: '#FF9F43',
  orangeDark: '#D67C27', // 3D bottom lip under orange buttons
  orangeSoft: '#FFDCC2',
  teal: '#5CC8C2',
  tealDark: '#006763',
  tealSoft: '#D9F4F2',
  green: '#7BC47F',
  greenDark: '#4E9A53',
  greenSoft: '#E3F4E3',

  // Feedback
  danger: '#BA1A1A',
  dangerSoft: '#FFDAD6',

  // Rarity colours (friends collection)
  common: '#9A8F86',
  rare: '#4A90D9',
  epic: '#9B6BD6',
  legendary: '#E8A317',
} as const;

export type ColorName = keyof typeof colors;
