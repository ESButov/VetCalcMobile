import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppHeader } from '@/components/layout/app-header';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export const BOTTOM_TAB_BAR_HEIGHT = 60;

export function AppScreenShell({ children }: PropsWithChildren) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: theme.screen }]}>
      <View style={styles.outer}>
        <View style={styles.inner}>
          <AppHeader />
          <View
            style={[
              styles.content,
              {
                paddingBottom: BOTTOM_TAB_BAR_HEIGHT + insets.bottom + Spacing.four,
              },
            ]}>
            {children}
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  outer: {
    alignItems: 'center',
    flex: 1,
  },
  inner: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    width: '100%',
  },
  content: {
    flex: 1,
    paddingTop: Spacing.three,
  },
});
