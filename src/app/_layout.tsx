import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';

import { useColorScheme } from '@/hooks/use-color-scheme';

import AppTabs from '@/components/custom/app-tabs-custom';

export default function RootLayout() {
  const scheme = useColorScheme();

  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AppTabs />
    </ThemeProvider>
  );
}
