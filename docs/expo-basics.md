# Expo: краткое введение для VetCalcMobile

Этот файл нужен как стартовая карта: что такое Expo, как мыслить о проекте, как запускать приложение и как подойти к двум первым задачам без ощущения, что всё держится на магии.

На этом этапе мы не меняем код приложения. Ниже описаны принципы и текущая структура проекта.

## 1. Что такое Expo

Expo - это надстройка и экосистема вокруг React Native. React Native отвечает за то, чтобы писать интерфейс на React и получать нативные Android/iOS-экраны. Expo добавляет поверх этого готовые инструменты:

- запуск проекта через Metro Bundler;
- просмотр приложения через Expo Go;
- development build, когда нужны нативные модули за пределами Expo Go;
- Expo Router для навигации;
- Expo SDK для камеры, уведомлений, шрифтов, изображений, secure storage, splash screen и других мобильных API;
- EAS Build для сборки Android/iOS-приложений;
- EAS Update для доставки JS-обновлений без полной пересборки приложения.

Короткая модель:

```text
React-компоненты -> React Native -> нативный Android/iOS UI
                         ^
                         |
              Expo CLI, Expo SDK, Router, сборки, обновления
```

## 2. Как приложение запускается

Обычный цикл работы:

```bash
npm install
npx expo start
```

После запуска `npx expo start` поднимается Metro Bundler. Он собирает JavaScript/TypeScript-код и отдаёт его приложению.

Варианты запуска:

- `Expo Go` - быстрый способ открыть приложение на телефоне через QR-код.
- Android emulator - запуск на эмуляторе Android.
- iOS Simulator - запуск на симуляторе iOS, если установлен Xcode.
- Web - запуск браузерной версии.
- Development build - собственная dev-сборка приложения, если нужны нативные зависимости, которых нет в Expo Go.

В `package.json` текущего проекта уже есть команды:

```bash
npm run start
npm run android
npm run ios
npm run web
npm run lint
```

Важно: Expo-зависимости лучше добавлять через:

```bash
npx expo install package-name
```

Так Expo подбирает версии, совместимые с текущим SDK.

## 3. Как устроен Expo-проект

В текущем проекте `VetCalcMobile` используется структура с `src/`:

```text
src/
  app/
    _layout.tsx
    index.tsx
    explore.tsx
  components/
  constants/
  hooks/
assets/
app.json
package.json
tsconfig.json
```

Главные роли:

- `package.json` - зависимости и команды запуска.
- `app.json` - конфигурация Expo-приложения: имя, иконки, splash screen, тема, плагины.
- `src/app/` - экраны и навигация через Expo Router.
- `src/app/_layout.tsx` - общий layout, который оборачивает экраны.
- `src/app/index.tsx` - главный экран `/`.
- `src/app/explore.tsx` - экран `/explore`.
- `src/components/` - переиспользуемые элементы интерфейса.
- `src/constants/theme.ts` - цвета, шрифты, отступы и другие дизайн-константы.
- `src/hooks/` - маленькие функции-хуки для доступа к теме и системным настройкам.
- `assets/` - изображения, иконки, splash-ресурсы.

## 4. Как работает навигация

В проекте используется `expo-router`. Его идея: маршрут приложения определяется файловой структурой.

Примеры:

```text
src/app/index.tsx   -> /
src/app/explore.tsx -> /explore
src/app/_layout.tsx -> общий layout для экранов рядом с ним
```

`_layout.tsx` не является отдельным экраном. Он задаёт оболочку: провайдеры, навигаторы, общие элементы, которые должны быть доступны на всех дочерних экранах.

В текущем проекте `src/app/_layout.tsx` делает три вещи:

- определяет текущую системную тему через `useColorScheme()`;
- подключает `ThemeProvider` из `expo-router`;
- рендерит `AnimatedSplashOverlay` и `AppTabs`.

То есть упрощённо:

```text
_layout.tsx
  -> ThemeProvider
    -> AnimatedSplashOverlay
    -> AppTabs
      -> текущий экран
```

## 5. Как работает панель навигации

В текущем проекте есть две реализации `AppTabs`:

```text
src/components/app-tabs.tsx
src/components/app-tabs.web.tsx
```

React Native/Expo умеет выбирать файл по платформе:

- на iOS/Android будет использоваться `app-tabs.tsx`;
- на web будет использоваться `app-tabs.web.tsx`.

### Native-версия

`src/components/app-tabs.tsx` использует:

```text
expo-router/unstable-native-tabs
```

Это нативная tab-панель. Она ближе к системному поведению платформы и использует `NativeTabs`.

Внутри есть два таба:

- `index` - главный экран;
- `explore` - экран Explore.

Каждый таб задаётся через `NativeTabs.Trigger`. У него есть:

- `name` - имя маршрута;
- `Label` - текст вкладки;
- `Icon` - иконка вкладки.

### Web-версия

`src/components/app-tabs.web.tsx` использует:

```text
expo-router/ui
```

Здесь табы более "ручные":

- `Tabs` - контейнер всей tab-навигации;
- `TabSlot` - место, куда выводится активный экран;
- `TabList` - список кнопок навигации;
- `TabTrigger` - связь кнопки с маршрутом;
- `TabButton` - собственный внешний вид кнопки.

Именно этот подход полезен для задачи "сделать собственную панель навигации": Expo Router берёт на себя навигационную механику, а мы рисуем внешний вид сами.

## 6. Как работает светлая и тёмная тема

В `app.json` уже включено:

```json
"userInterfaceStyle": "automatic"
```

Это значит: приложение может следовать системной теме устройства.

В `src/constants/theme.ts` описаны две палитры:

```text
Colors.light
Colors.dark
```

Сейчас в них есть:

- `text` - основной цвет текста;
- `background` - основной фон;
- `backgroundElement` - фон карточек/панелей;
- `backgroundSelected` - фон выбранных элементов;
- `textSecondary` - вторичный текст.

Хук `src/hooks/use-color-scheme.ts` отдаёт текущую системную тему через React Native `useColorScheme`.

Хук `src/hooks/use-theme.ts` превращает системную тему в конкретный набор цветов:

```text
system color scheme -> light/dark -> Colors.light или Colors.dark
```

Компоненты `ThemedView` и `ThemedText` используют `useTheme()`, чтобы автоматически брать цвета из активной темы.

Пример принципа:

```text
ThemedText
  -> useTheme()
  -> theme.text
  -> Text получает нужный цвет

ThemedView
  -> useTheme()
  -> theme.background или theme.backgroundElement
  -> View получает нужный фон
```

## 7. Как подойти к задаче с собственной навигацией

Наша будущая задача: реализовать собственную панель навигации и настроить цветовую тему.

Хороший порядок работы:

1. Определить основные экраны приложения.
   Например: главный экран, калькулятор, история, настройки.

2. Решить, нужна ли одинаковая панель на Android, iOS и web.
   Если нужен полный контроль над видом, лучше идти через `expo-router/ui` и собственные кнопки.

3. Расширить тему.
   Для реального приложения палитре, вероятно, понадобятся дополнительные токены:
   `primary`, `primaryText`, `border`, `danger`, `success`, `surface`, `surfaceMuted`.

4. Сделать один компонент кнопки таба.
   Он должен знать:
   - выбран ли таб;
   - какую иконку показать;
   - какой текст показать;
   - какие цвета взять из темы.

5. Собрать панель из нескольких `TabTrigger`.
   Каждый `TabTrigger` должен вести на конкретный маршрут.

6. Проверить Safe Area.
   На телефонах есть нижняя системная область, вырезы, жестовая зона. Панель не должна попадать под них.

7. Проверить светлую и тёмную темы.
   Нужно смотреть не только фон, но и контраст текста, иконок, selected state и disabled/secondary элементов.

## 8. Что уже используется в текущем проекте

### `expo-router`

Отвечает за маршруты и навигацию. Точка входа указана в `package.json`:

```json
"main": "expo-router/entry"
```

Это говорит Expo запускать приложение через Router.

### `ThemeProvider`

Используется в `src/app/_layout.tsx`. Даёт навигации понимание текущей темы. Сейчас подключаются стандартные темы:

```text
DefaultTheme
DarkTheme
```

### `SplashScreen`

`expo-splash-screen` управляет стартовым экраном приложения. В `_layout.tsx` вызывается `preventAutoHideAsync()`, чтобы splash screen не исчез сам слишком рано.

### `AnimatedSplashOverlay`

Кастомный компонент поверх стартового состояния. Он находится в `src/components/animated-icon.tsx`.

### `NativeTabs`

Нативная tab-навигация для iOS/Android. Сейчас она используется в `src/components/app-tabs.tsx`.

### `expo-router/ui`

Набор headless-компонентов для ручной сборки навигации. Сейчас используется в `src/components/app-tabs.web.tsx`. Это хороший ориентир для будущей кастомной панели.

### `ThemedView`

Обёртка над обычным `View`. Она автоматически задаёт фон из текущей темы.

### `ThemedText`

Обёртка над обычным `Text`. Она автоматически задаёт цвет текста и типографический стиль: `title`, `subtitle`, `small`, `code`, `link` и т.д.

### `useTheme`

Хук, который возвращает текущую палитру из `Colors`.

### `useColorScheme`

Хук, который определяет системную тему. Для web есть отдельная версия `use-color-scheme.web.ts`, потому что web-рендеру нужно корректно дождаться клиентской гидратации.

### `Platform`

Позволяет писать разное поведение для Android, iOS и web. Используется, например, в `index.tsx`, `explore.tsx`, `theme.ts`.

### `SafeAreaView` и `useSafeAreaInsets`

Нужны, чтобы интерфейс не попадал под системные области: status bar, вырезы, нижнюю жестовую область.

### `Spacing`, `Fonts`, `BottomTabInset`, `MaxContentWidth`

Это простые дизайн-константы:

- `Spacing` задаёт шкалу отступов;
- `Fonts` задаёт платформенные шрифты;
- `BottomTabInset` помогает оставить место под нижнюю навигацию;
- `MaxContentWidth` ограничивает ширину контента на больших экранах.

### `expo-image`

Более функциональная замена стандартному `Image` из React Native. Сейчас используется на экране `explore`.

### `expo-symbols`

Позволяет использовать системные символы, особенно полезно на iOS. В проекте используется для иконок внешних ссылок.

### `ExternalLink`

Компонент для ссылок. На web открывает ссылку как обычный browser link, а на native открывает её через in-app browser с помощью `expo-web-browser`.

## 9. Как читать текущий проект

Если хочешь понять приложение, лучше идти в таком порядке:

1. `package.json`
   Сначала понять зависимости и команды.

2. `app.json`
   Потом посмотреть, какие Expo-возможности включены.

3. `src/app/_layout.tsx`
   Затем понять общую оболочку приложения.

4. `src/components/app-tabs.tsx` и `src/components/app-tabs.web.tsx`
   После этого понять навигацию.

5. `src/constants/theme.ts`
   Потом разобраться с цветами, отступами и шрифтами.

6. `src/components/themed-view.tsx` и `src/components/themed-text.tsx`
   В конце понять, как тема применяется к UI.

## 10. Практическая цель следующего шага

Когда перейдём к реализации, цель можно сформулировать так:

```text
Создать единую дизайн-систему цветов для light/dark theme
и применить её к собственной нижней панели навигации.
```

Ожидаемый результат:

- табы соответствуют маршрутам;
- выбранный таб визуально отличается;
- панель корректно выглядит в светлой и тёмной теме;
- панель не конфликтует с safe area;
- код остаётся разложенным по смыслу: тема отдельно, навигация отдельно, экранный контент отдельно.

## Полезные официальные разделы

- Expo tutorial: https://docs.expo.dev/tutorial/create-your-first-app/
- Expo Router: https://docs.expo.dev/router/introduction/
- Custom tabs: https://docs.expo.dev/router/advanced/custom-tabs/
- Color themes: https://docs.expo.dev/develop/user-interface/color-themes/
- Development builds: https://docs.expo.dev/develop/development-builds/introduction/
- EAS Build: https://docs.expo.dev/build/introduction/
