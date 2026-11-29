import type { TextStyle } from 'react-native';

/** Font families loaded in src/app/_layout.tsx (Android needs one family per weight). */
export const fonts = {
  semibold: 'NunitoSans_600SemiBold',
  bold: 'NunitoSans_700Bold',
  extrabold: 'NunitoSans_800ExtraBold',
  black: 'NunitoSans_900Black',
} as const;

/**
 * Five sizes only (32 / 22 / 18 / 16 / 14 / 12) — fewer sizes = calmer screens.
 * One bold headline per screen; body text stays semibold.
 */
export const typography = {
  display: { fontFamily: fonts.black, fontSize: 32, lineHeight: 40, letterSpacing: -0.5 },
  title: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 28, letterSpacing: -0.2 },
  headline: { fontFamily: fonts.extrabold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  bodySm: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.extrabold, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: fonts.bold, fontSize: 12, lineHeight: 16 },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
