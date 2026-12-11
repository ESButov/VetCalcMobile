import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { Colors, Spacing } from '@/constants/theme';

import { getSupportContacts, openSupportContact, type SupportContact } from './contacts';

const contacts = getSupportContacts();

export default function SettingsScreen() {
  const dark = useColorScheme() === 'dark';
  const colors = dark ? Colors.darkCustom : Colors.lightCustom;
  const [linkUnavailable, setLinkUnavailable] = useState(false);

  async function handleContactPress(contact: SupportContact) {
    setLinkUnavailable(false);
    const result = await openSupportContact(contact, (url) => Linking.openURL(url));
    setLinkUnavailable(result !== 'opened');
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.screen, { backgroundColor: colors.background }]}
      testID="settings-contacts"
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
            Настройки
          </Text>
          <View style={[styles.card, { backgroundColor: colors.backgroundAlt }]}>
            <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>
              Контакты
            </Text>
            {contacts.length === 0 ? (
              <Text style={[styles.description, { color: colors.textSecondary }]}>
                Контакты пока не указаны.
              </Text>
            ) : (
              contacts.map((contact) => (
                <Pressable
                  key={contact.url}
                  accessibilityRole="link"
                  onPress={() => void handleContactPress(contact)}
                  style={({ pressed }) => [
                    styles.contact,
                    { backgroundColor: colors.background },
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.contactLabel, { color: colors.text }]}>{contact.label}</Text>
                  <Text style={[styles.description, { color: colors.textSecondary }]}>
                    {contact.url.replace(/^mailto:/i, '')}
                  </Text>
                </Pressable>
              ))
            )}
            {linkUnavailable && (
              <Text
                accessibilityLiveRegion="polite"
                accessibilityRole="alert"
                style={[styles.description, { color: colors.text }]}
              >
                Не удалось открыть ссылку. Проверьте, есть ли подходящее приложение на устройстве.
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scrollContent: { padding: Spacing.three, alignItems: 'center' },
  content: { width: '100%', maxWidth: 640, gap: Spacing.three },
  title: { fontSize: 32, fontWeight: '700' },
  card: { padding: Spacing.three, borderRadius: Spacing.three, gap: Spacing.two },
  heading: { fontSize: 20, fontWeight: '700' },
  description: { fontSize: 16 },
  contact: { minHeight: 48, borderRadius: Spacing.two, padding: Spacing.three, gap: Spacing.one },
  contactLabel: { fontSize: 16, fontWeight: '600', textDecorationLine: 'underline' },
  pressed: { opacity: 0.75 },
});
