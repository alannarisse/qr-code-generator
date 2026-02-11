import { useRef, useEffect } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
  View,
} from 'react-native';
import gsap from 'gsap';

interface AnimatedButtonProps {
  onPress: () => void;
  title: string;
  variant: 'primary' | 'secondary' | 'outline';
  testID?: string;
}

const COLORS = {
  primary: {
    bg: '#468AA9',
    text: 'white',
    border: '#ffffff',
  },
  secondary: {
    bg: '#86A873',
    text: 'white',
    border: '#ffffff',
  },
  outline: {
    bg: 'white',
    text: '#666',
    border: '#d7ac0d',
  },
};

export default function AnimatedButton({
  onPress,
  title,
  variant,
  testID,
}: AnimatedButtonProps) {
  const buttonRef = useRef<View>(null);
  const textRef = useRef<Text>(null);

  const colors = COLORS[variant];
  const isOutline = variant === 'outline';

  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const button = buttonRef.current as unknown as HTMLElement;
    const text = textRef.current as unknown as HTMLElement;

    if (!button || !text) return;

    const handleMouseEnter = () => {
      gsap.to(button, {
        backgroundColor: colors.border,
        borderColor: colors.bg,
        scale: 1.02,
        duration: 0.2,
        ease: 'power2.out',
      });
      gsap.to(text, {
        color: colors.bg,
        duration: 0.2,
        ease: 'power2.out',
      });
    };

    const handleMouseLeave = () => {
      gsap.to(button, {
        backgroundColor: colors.bg,
        borderColor: colors.border,
        scale: 1,
        duration: 0.2,
        ease: 'power2.out',
      });
      gsap.to(text, {
        color: colors.text,
        duration: 0.2,
        ease: 'power2.out',
      });
    };

    button.addEventListener('mouseenter', handleMouseEnter);
    button.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      button.removeEventListener('mouseenter', handleMouseEnter);
      button.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [colors, isOutline]);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      testID={testID}
    >
      <View
        ref={buttonRef}
        style={[
          styles.button,
          {
            backgroundColor: colors.bg,
            borderWidth: 1,
            borderColor: colors.border,
          },
          variant === 'outline' && styles.outlineButton,
          variant === 'secondary' && styles.secondaryButton,
        ]}
      >
        <Text
          ref={textRef}
          style={[styles.buttonText, { color: colors.text }]}
        >
          {title}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      web: {
        cursor: 'pointer',
        transition: 'transform 0.2s ease',
      },
    }),
  },
  outlineButton: {
    paddingHorizontal: 20,
  },
  secondaryButton: {
    paddingHorizontal: 30,
  },
  buttonText: {
    fontSize: 16,
    fontFamily: 'Cabin_600SemiBold',
  },
});
