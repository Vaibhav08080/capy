import { Text, type TextProps } from 'react-native';

import { colors, typography, type TypographyVariant } from '@/theme';

type Props = TextProps & {
  variant?: TypographyVariant;
  color?: string;
  center?: boolean;
};

/** Use this instead of <Text> so every label gets the right font + colour. */
export function AppText({ variant = 'bodyMd', color = colors.text, center, style, ...rest }: Props) {
  return (
    <Text
      {...rest}
      allowFontScaling={false}
      style={[typography[variant], { color }, center && { textAlign: 'center' }, style]}
    />
  );
}
