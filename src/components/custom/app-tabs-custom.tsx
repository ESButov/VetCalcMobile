import { AppIcon, type AppIconName } from "@/components/icons/app-icons";
import { AppScreenShell, BOTTOM_TAB_BAR_HEIGHT } from "@/components/layout/app-screen-shell";
import { applyOpacity, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { TAB_ROUTES } from "@/navigation/app-routes";
import { TabList, Tabs, TabSlot, TabTrigger, TabTriggerSlotProps } from "expo-router/ui";
import { Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";


export default function UIAppTabs() {
  const insets = useSafeAreaInsets();
  const colors = useTheme();

  return (
    <Tabs style={[styles.root, { backgroundColor: colors.screen }]}>
      <AppScreenShell>
        <TabSlot style={styles.tabSlot} />
      </AppScreenShell>

      <TabList
        style={[
          styles.gridContainer,
          {
            borderTopColor: colors.divider,
            bottom: insets.bottom + Spacing.three,
          },
        ]}>
        {TAB_ROUTES.map((route) => (
          <TabTrigger key={route.id} name={route.id} href={route.href} asChild>
            <UITabButton icon={route.icon} label={route.title} />
          </TabTrigger>
        ))}
      </TabList>
    </Tabs>
  )
}

function UITabButton({
  isFocused,
  icon,
  label,
  ...props
}: TabTriggerSlotProps & { icon: AppIconName; label: string }) {
  const colors = useTheme();

  return (
    <Pressable
      {...props}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.navButton,
        isFocused && {
          backgroundColor: applyOpacity(colors.accent, 24),
          borderColor: colors.focusRing,
        },
        pressed && styles.pressed,
      ]}>
      <AppIcon
        name={icon}
        size={Spacing.four}
        color={isFocused ? colors.accentStrong : colors.textMuted}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  tabSlot: {
    flex: 1,
  },
  gridContainer: {
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: Spacing.one,
    height: BOTTOM_TAB_BAR_HEIGHT,
    left: Spacing.three,
    paddingHorizontal: Spacing.one,
    paddingTop: Spacing.two,
    position: 'absolute',
    right: Spacing.three,
  },
  navButton: {
    alignItems: 'center',
    borderColor: 'transparent',
    borderRadius: Spacing.three,
    borderWidth: 1,
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    gap: Spacing.half,
    justifyContent: 'center',
    minHeight: 48,
    minWidth: 0,
    paddingHorizontal: Spacing.one,
    paddingVertical: Spacing.one,
  },
  pressed: {
    opacity: 0.7,
  },
})
