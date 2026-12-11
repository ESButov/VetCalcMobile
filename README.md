# VetCalcMobile

Предварительная версия ассистента СЛР для проверки работы приложения. Не предназначена для клинического применения до ветеринарного подтверждения содержания и проверки на устройствах. Две вкладки: **СЛР** и **Настройки**. Настройки содержат только блок контактов.

## Запуск

Нужны Node.js 24 (версия закреплена в `.nvmrc`) и npm.

```bash
npm ci
npm run web      # открыть URL, показанный Expo
npm run android  # Android с установленной средой разработки
npm run ios      # iOS с установленной средой разработки на macOS
```

Используйте совместимый со **SDK 57** Expo Go или development build. Экспорт Metro проверяет JavaScript и ассеты; не создаёт APK или IPA.

## Проверки

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run export:web
npm run export:native -- --output-dir dist-native
```

В [документации переноса](docs/cpr-port.md) перечислены исходные версии, архитектура, тест-кейсы, правила работы и ограничения. Отдельно: [журнал изменений](CHANGELOG.md). Чтобы добавить контакт, внесите подтверждённый владельцем публичный адрес в `approvedContacts` в `src/features/settings/contacts.ts`.
