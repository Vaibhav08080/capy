import { Text, type TextProps } from 'react-native';

import { colors, typography, type TypographyVariant } from '@/theme';

type Props = TextProps & {
  variant?: TypographyVariant;
  color?: string;
  center?: boolean;
};

/** Use instead of <Text> so every label gets the right font + colour. Respects the phone's font size (up to 1.3x). */
export function AppText({ variant = 'body', color = colors.text, center, style, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[typography[variant], { color }, center && { textAlign: 'center' }, style]}
    />
  );
}
