/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    shell: '#101820', // --app-home-shell
    screen: '#eefaf8', // --app-home-screen
    screenTop: '#d8f5f0', // --app-home-screen-top
    text: '#092738', // --app-home-text
    textMuted: '#3b6872', // --app-home-text-muted
    cardBackground: '#ffffffc2', // --app-home-card
    cardSoftBackground: '#ffffffa8', // --app-home-card-soft
    cardInnerBackground: '#ffffff99', // --app-home-card-inner
    cardBorder: '#74ccc76b', // --app-home-card-border
    cardBackgroundHover: '#ffffffeb', // --app-home-card-hover
    fieldBackground: '#ffffffdb', // --app-home-field-bg
    popupBackground: '#f8ffff', // --app-home-popup-bg
    dangerBackground: '#fff5f2d1', // --app-home-danger-bg
    dangerText: '#a53d2d', // --app-home-danger-text
    successBackground: '#ddfaf3eb', // --app-home-success-bg
    successText: '#08645f', // --app-home-success-text
    divider: '#09273829', // --app-home-divider
    focusRing: '#2fc8c447', // --app-home-focus-ring
    accent: '#2fc8c4', // --app-home-accent
    accentStrong: '#0aa6a2', // --app-home-accent-strong
  },
  dark: {
    shell: '#050807', // --app-home-shell
    screen: '#0b1412', // --app-home-screen
    screenTop: '#10241f', // --app-home-screen-top
    text: '#eefaf4', // --app-home-text
    textMuted: '#9dc3b8', // --app-home-text-muted
    cardBackground: '#142621e6', // --app-home-card
    cardSoftBackground: '#10201cd1', // --app-home-card-soft
    cardInnerBackground: '#182e27c7', // --app-home-card-inner
    cardBorder: '#5be5ca4d', // --app-home-card-border
    cardBackgroundHover: '#1c372ff0', // --app-home-card-hover
    fieldBackground: '#071210d1', // --app-home-field-bg
    popupBackground: '#13231f', // --app-home-popup-bg
    dangerBackground: '#4a201ff0', // --app-home-danger-bg
    dangerText: '#ffb7aa', // --app-home-danger-text
    successBackground: '#194d3dd6', // --app-home-success-bg
    successText: '#9CF0CF', // --app-home-success-text
    divider: '#aee5d62e', // --app-home-divider
    focusRing: '#5be5ca47', // --app-home-focus-ring
    accent: '#42d9c8', // --app-home-accent
    accentStrong: '#78ead9', // --app-home-accent-strong
  },
} as const;

export type ThemeColor = keyof typeof Colors.light
& keyof typeof Colors.dark;

export function applyOpacity(color: string, alpha: number, percent: boolean = false) {
  if (!percent) return `${color}${alpha}`;

  // Ограничиваем диапазон от 0 до 100
  const clamped = Math.max(0, Math.min(100, alpha));
  
  // Переводим в диапазон 0-255 и округляем
  const value = Math.round(clamped * 2.55);
  
  // Конвертируем в HEX и добавляем ведущий ноль, если нужно
  const alphaHex = value.toString(16).toUpperCase().padStart(2, '0');
  return `${color}${alphaHex}`;
}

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
