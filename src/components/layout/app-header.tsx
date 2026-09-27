import { usePathname, useRouter } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { APP_NAME, getHeaderRouteMeta } from '@/navigation/app-routes';

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const theme = useTheme();
  const routeMeta = getHeaderRouteMeta(pathname);
  const canGoBack = routeMeta.showBack && router.canGoBack();

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.screen,
          borderColor: theme.cardBorder,
        },
        getCardShadow(theme.shell),
      ]}>
      <View style={styles.textColumn}>
        <Text style={[styles.appName, { color: theme.accentStrong }]}>{APP_NAME}</Text>

        {canGoBack && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Назад"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backLink, pressed && styles.pressed]}>
            <Text style={[styles.backText, { color: theme.accentStrong }]}>‹ Назад</Text>
          </Pressable>
        )}

        <Text
          adjustsFontSizeToFit
          minimumFontScale={0.75}
          numberOfLines={1}
          style={[styles.title, { color: theme.text }]}>
          {routeMeta.title}
        </Text>

        <View style={[styles.underline, { backgroundColor: theme.accent }]} />
      </View>

      <View
        accessibilityLabel="Логотип приложения"
        style={[
          styles.logoPlaceholder,
          {
            backgroundColor: theme.accent,
          },
          getLogoShadow(theme.shell),
        ]}
      />
    </View>
  );
}

function getCardShadow(color: string): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `0px 10px 11px ${color}1f`,
    };
  }

  return {
    elevation: 8,
    shadowColor: color,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.12,
    shadowRadius: 11,
  };
}

function getLogoShadow(color: string): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `0px 10px 18px ${color}33`,
    };
  }

  return {
    elevation: 8,
    shadowColor: color,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.2,
    shadowRadius: 18,
  };
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: Spacing.three,
    justifyContent: 'space-between',
    minHeight: 133,
    padding: Spacing.four - Spacing.one,
  },
  textColumn: {
    flex: 1,
    minWidth: 0,
  },
  appName: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 23,
  },
  backLink: {
    alignSelf: 'flex-start',
    marginTop: Spacing.two,
  },
  backText: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
  },
  pressed: {
    opacity: 0.65,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 34,
    marginTop: Spacing.two,
  },
  underline: {
    borderRadius: 999,
    height: 4,
    marginTop: Spacing.three,
    width: 104,
  },
  logoPlaceholder: {
    borderRadius: 16,
    height: 58,
    width: 58,
  },
});
