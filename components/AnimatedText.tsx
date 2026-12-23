import {
  StyleSheet,
  TextInput,
  type StyleProp,
  type TextInputProps,
  type TextStyle,
} from 'react-native';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';

const Field = Animated.createAnimatedComponent(TextInput);

export type AnimatedTextProps = {
  text: SharedValue<string>;
  /**
   * What the field reads on its very first frame.
   *
   * Reanimated applies the first animated-props update before the native field
   * exists, so it lands nowhere and the label stays empty until `text` next
   * changes. On a page that mounts with its text already settled that wait is
   * unbounded — the token header used to sit blank until the next quote arrived.
   * The caller passes this rather than the component reading `text.value`,
   * because reading a shared value during render is exactly what it looks like.
   */
  initial?: string;
  style?: StyleProp<TextStyle>;
};

/**
 * Text whose content is driven from the UI thread.
 *
 * `Text` can only take a new string through a React render, so this uses a
 * read-only `TextInput` instead: its `text` prop is animatable, which lets a
 * worklet rewrite the label every frame without waking the JS thread.
 */
export const AnimatedText = ({ text, initial = '', style }: AnimatedTextProps) => {
  // `text` is a real animatable prop on the native field, but it is not part of
  // TextInput's public prop types, so the cast is unavoidable.
  const animatedProps = useAnimatedProps(
    () => ({ text: text.value }) as unknown as Partial<TextInputProps>,
  );

  return (
    <Field
      editable={false}
      // Nothing here should behave like a field the user can reach.
      pointerEvents="none"
      scrollEnabled={false}
      // Android's EditText paints the theme's underline in behind the text, and
      // iOS has no equivalent — left alone the same label is underscored on one
      // platform and clean on the other.
      underlineColorAndroid="transparent"
      defaultValue={initial}
      style={[styles.field, style]}
      animatedProps={animatedProps}
    />
  );
};

const styles = StyleSheet.create({
  // TextInput carries platform chrome that Text does not; strip it back so the
  // label sits exactly where an equivalent <Text> would.
  field: { padding: 0, margin: 0 },
});
