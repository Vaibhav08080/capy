/**
 * Palette (60 / 30 / 10):
 *   60% cream + sand   → backgrounds
 *   30% wood + teal    → structure, focus
 *   10% orange         → ONLY rewards and the main button
 * Missed things are grey, never red.
 */
export const colors = {
  background: '#FFF8F1',
  sand: '#F5E6C8',
  sandDeep: '#EAD7B5',
  cream: '#FFFBF3',
  creamLow: '#FFF2DB',
  creamMid: '#FCECCE',
  white: '#FFFFFF',

  text: '#3B2F2A',
  textMuted: '#6B5A4F',
  textSoft: '#94857A',
  border: '#E6D6C3',

  brown: '#A47551',
  brownDark: '#7C5331',
  brownDeep: '#5E3D22',

  orange: '#EB8A2F', // main button + rewards
  orangeLip: '#C46A16',
  orangeSoft: '#FFE3C7',
  orangeText: '#B85C12', // orange text that passes contrast on cream

  teal: '#5CC8C2',
  tealDark: '#0F7F79',
  tealSoft: '#DDF4F2',
  green: '#6BBF73',
  greenSoft: '#E4F4E5',
} as const;

export type ColorName = keyof typeof colors;
