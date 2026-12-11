import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { AppIcon, type AppIconName } from '@/components/icons/app-icons';
import { Colors, Spacing } from '@/constants/theme';

export default function AppTabs() {
  const colors = useColorScheme() === 'dark' ? Colors.darkCustom : Colors.lightCustom;
  const { bottom } = useSafeAreaInsets();

  return (
    <Tabs style={{ ...styles.container, backgroundColor: colors.background }}>
      <TabSlot style={styles.content} />
      <TabList
        style={[styles.tabs, { backgroundColor: colors.backgroundAlt, paddingBottom: bottom }]}
      >
        <TabTrigger name="cpr" href="/" asChild>
          <TabButton icon="cprAssistant" label="СЛР" />
        </TabTrigger>
        <TabTrigger name="settings" href="/settings" asChild>
          <TabButton icon="settings" label="Настройки" />
        </TabTrigger>
      </TabList>
    </Tabs>
  );
}

type TabProps = TabTriggerSlotProps & { icon: AppIconName; label: string };
function TabButton({ icon, label, isFocused, ...props }: TabProps) {
  const colors = useColorScheme() === 'dark' ? Colors.darkCustom : Colors.lightCustom;
  const color = isFocused ? colors.text : colors.textSecondary;
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(isFocused) }}
      style={[styles.tab, isFocused && { backgroundColor: colors.buttonActiveBg }]}
    >
      <View accessible={false}>
        <AppIcon name={icon} color={color} size={22} />
      </View>
      <Text style={{ color, fontWeight: isFocused ? '700' : '500' }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  tabs: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#78988c',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.one,
  },
  tab: {
    flex: 1,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: Spacing.two,
    gap: Spacing.one,
  },
});
