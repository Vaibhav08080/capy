import type { TextStyle } from 'react-native';

/**
 * Font family names. These keys must match what we load in `src/app/_layout.tsx`.
 * On Android, custom fonts ignore `fontWeight`, so each weight is its own family.
 */
export const fonts = {
  semibold: 'NunitoSans_600SemiBold',
  bold: 'NunitoSans_700Bold',
  extrabold: 'NunitoSans_800ExtraBold',
  black: 'NunitoSans_900Black',
} as const;

/** Text presets from DESIGN.md → use with <AppText variant="..."> */
export const typography = {
  displayLg: { fontFamily: fonts.black, fontSize: 36, lineHeight: 44, letterSpacing: -0.7 },
  headlineLg: { fontFamily: fonts.extrabold, fontSize: 28, lineHeight: 36, letterSpacing: -0.3 },
  headlineMd: { fontFamily: fonts.extrabold, fontSize: 22, lineHeight: 28 },
  headlineSm: { fontFamily: fonts.bold, fontSize: 18, lineHeight: 24 },
  bodyLg: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 24 },
  bodyMd: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
  bodySm: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
  labelLg: { fontFamily: fonts.extrabold, fontSize: 14, lineHeight: 18, letterSpacing: 0.3 },
  labelMd: { fontFamily: fonts.extrabold, fontSize: 12, lineHeight: 16, letterSpacing: 0.4 },
  labelSm: { fontFamily: fonts.black, fontSize: 10, lineHeight: 14, letterSpacing: 0.5 },
} satisfies Record<string, TextStyle>;

export type TypographyVariant = keyof typeof typography;
