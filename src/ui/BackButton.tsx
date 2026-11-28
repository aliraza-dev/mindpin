import { I18nManager, Pressable, StyleSheet } from 'react-native';

import { Icon } from './Icon';
import { tokens } from './tokens';

type Props = { onPress: () => void; accessibilityLabel: string };

// The arrow points the way back: to the left, or to the right in a right-to-left layout.
export function BackButton({ onPress, accessibilityLabel }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[styles.button, I18nManager.isRTL && styles.mirrored]}
    >
      <Icon name="back" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: tokens.size.backButton,
    height: tokens.size.backButton,
    borderRadius: tokens.size.backButton / 2,
  },
  mirrored: { transform: [{ scaleX: -1 }] },
});
