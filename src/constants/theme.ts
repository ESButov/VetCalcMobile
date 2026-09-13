/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
  lightCustom: {
    background: '#eefaf8',
    backgroundAlt: '#d8f5f0',
    text: '#092738',
    textSecondary: '#3b6872',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    primary: '#2fc8c4',
    primarySecondary: '#0aa6a2',
    buttonActiveBg: '#2fc8c424',
    buttonActiveBorder: '#2fc8c485',
  },
  darkCustom: {
    background: '#0b1412',
    backgroundAlt: '#10241f',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    text: '#eefaf4',
    textSecondary: '#9dc3b8',
    primary: '#42d9c8',
    primarySecondary: '#78ead9',
    buttonActiveBg: '#2fc8c424',
    buttonActiveBorder: '#2fc8c485',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark & keyof typeof Colors.lightCustom
& keyof typeof Colors.darkCustom;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  fiveHalf: 48,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
