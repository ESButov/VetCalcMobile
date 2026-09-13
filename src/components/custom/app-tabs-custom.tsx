import { AppIcon, type AppIconName } from "@/components/icons/app-icons";
import { Colors, Spacing } from "@/constants/theme";
import { TabList, Tabs, TabSlot, TabTrigger, TabTriggerSlotProps } from "expo-router/ui";
import { useMemo } from "react";
import { Pressable, StyleSheet, Text, useColorScheme } from "react-native";


export default function UIAppTabs() {
  return (
    <Tabs>
      <TabSlot />
      <TabList style={styles.gridContainer}>
        <TabTrigger name="references" href="/references" asChild>
          <UITabButton icon="reference">Ref</UITabButton>
        </TabTrigger>
        <TabTrigger name="calculators-home" href="/" asChild>
          <UITabButton icon="calculators">Home</UITabButton>
        </TabTrigger>
        <TabTrigger name="cpr" href="/cpr-guide" asChild>
          <UITabButton icon="cpr">CPR</UITabButton>
        </TabTrigger>
        <TabTrigger name="notes" href="/explore" asChild>
          <UITabButton icon="notes">Notes</UITabButton>
        </TabTrigger>
        <TabTrigger name="favorites" href="/favorites" asChild>
          <UITabButton icon="favorites">Fav</UITabButton>
        </TabTrigger>
        <TabTrigger name="settings" href="/settings" asChild>
          <UITabButton icon="settings">Sett</UITabButton>
        </TabTrigger>
      </TabList>
    </Tabs>
  )
}

const icons = {
  reference: 'referenceBook',
  calculators: 'calculators',
  notes: 'notes',
  favorites: 'favorites',
  settings: 'settings',
  cpr: 'cprAssistant'
} as const satisfies Record<string, AppIconName>;

function UITabButton({ children, isFocused, icon, ...props}: TabTriggerSlotProps & { icon?: keyof typeof icons }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'lightCustom' : 'darkCustom'];

  const active = useMemo(() => ({
    backgroundColor: colors.buttonActiveBg,
    borderColor: colors.buttonActiveBorder,
    color: colors.text,
  }), [scheme])

  return (
    <Pressable {...props} style={{...styles.navButton, ...(isFocused && active), }}>
      {icon && (
        <AppIcon
          name={icons[icon]}
          size={Spacing.four}
          color={isFocused ? colors.primarySecondary : colors.textSecondary}
        />
      )}
      {!icon && <Text style={{color: isFocused ? colors.primary : colors.text}}>{children}</Text>}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.three,
  },
  panel: {
    position: 'absolute',
    width: '100%',
    display: 'flex',
    justifyContent: 'space-around',
    padding: Spacing.three,
    bottom: Spacing.three,
    gap: Spacing.one,
  },
  navButton: {
    minWidth: 0,
    minHeight: 48,
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: Spacing.three,
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.half,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.one,
    display: 'flex',
    flex: 1,
  },

  gridContainer: {
    borderTopWidth: 1,
    borderTopColor: '#aee5d62e',
    flexDirection: 'row',
    gap: Spacing.one,
    paddingTop: Spacing.two,
    position: 'absolute',
    bottom: Spacing.five,
  },
  gridItem: {
    flex: 1,
    minWidth: 0,
  },
})
