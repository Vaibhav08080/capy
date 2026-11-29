export { colors } from './colors';
export { fonts, typography } from './typography';
export type { TypographyVariant } from './typography';

/** 8pt grid. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, margin: 20 } as const;

/** One radius family: 12 rows/chips, 24 sheets/cards, full pills. */
export const radius = { sm: 12, md: 16, lg: 24, xl: 32, full: 999 } as const;

/** Very soft shadow — use only on things floating over the island. */
export const softShadow = {
  shadowColor: '#3B2F2A',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

/** Bottom space reserved on tab screens for the tab bar. */
export const TAB_BAR_SPACE = 104;
