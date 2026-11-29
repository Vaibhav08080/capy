export { colors } from './colors';
export { fonts, typography } from './typography';
export type { TypographyVariant } from './typography';

/** Spacing scale (8pt grid with 4pt steps). */
export const space = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  margin: 20, // outer screen padding
} as const;

/** Corner radii — everything in this app is soft and round. */
export const radius = {
  sm: 8,
  md: 16,
  lg: 24, // cards
  xl: 32,
  full: 999, // pills
} as const;

/** The soft warm shadow used on floating cards. */
export const cardShadow = {
  shadowColor: '#3B2F2A',
  shadowOpacity: 0.08,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 3,
} as const;

/** Height reserved at the bottom of tab screens for the floating tab bar. */
export const TAB_BAR_SPACE = 120;
