import { useMemo, useState, type PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useColorScheme } from '@/hooks/use-color-scheme';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

import { CprDashboard, type Quality } from './cpr-dashboard';
import { appendTap, parseDecimal, tapRate } from './domain/inputs';
import { calculateClrDrugs, clrSpeciesLabels } from './domain/legacy-drugs';
import type { EventKind, SessionEvent } from './domain/session';
import { useCprSession } from './use-cpr-session';

type Palette = typeof Colors.lightCustom | typeof Colors.darkCustom;
type Species = 'cat' | 'dog';

const rhythmLabels = [
  'Асистолия',
  'Электрическая активность без пульса',
  'Фибрилляция желудочков',
  'Желудочковая тахикардия без пульса',
  'Наджелудочковая тахикардия',
  'Пульс найден',
  'Спонтанное дыхание',
] as const;

const eventLabels: Record<EventKind, string> = {
  start: 'Таймер запущен',
  pause: 'Пауза',
  interrupt: 'Приостановлено при прерывании',
  reset: 'Таймер сброшен',
  shock: 'Записан разряд',
  record: 'Запись',
};

function clockText(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function Action({
  children,
  colors,
  onPress,
  active = false,
  disabled = false,
  selected,
}: PropsWithChildren<{
  colors: Palette;
  onPress: () => void;
  active?: boolean;
  disabled?: boolean;
  selected?: boolean;
}>) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: active ? colors.buttonActiveBg : colors.background,
          borderColor: active ? colors.textSecondary : colors.buttonActiveBorder,
          opacity: disabled ? 0.45 : pressed ? 0.72 : 1,
        },
      ]}
    >
      <Text style={{ color: colors.text, fontWeight: '600' }}>{children}</Text>
    </Pressable>
  );
}

function Card({ title, colors, children }: PropsWithChildren<{ title: string; colors: Palette }>) {
  return (
    <View style={[styles.card, { backgroundColor: colors.backgroundAlt }]}>
      <Text accessibilityRole="header" style={[styles.heading, { color: colors.text }]}>
        {title}
      </Text>
      {children}
    </View>
  );
}

function Field({
  label,
  value,
  setValue,
  colors,
  decimal = false,
}: {
  label: string;
  value: string;
  setValue: (value: string) => void;
  colors: Palette;
  decimal?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={{ color: colors.textSecondary, fontWeight: '600' }}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        inputMode={decimal ? 'decimal' : 'text'}
        onChangeText={setValue}
        value={value}
        maxLength={decimal ? 12 : 100}
        autoComplete="off"
        style={[
          styles.input,
          {
            color: colors.text,
            borderColor: colors.textSecondary,
            backgroundColor: colors.background,
          },
        ]}
      />
    </View>
  );
}

export default function CprScreen() {
  const colors = useColorScheme() === 'dark' ? Colors.darkCustom : Colors.lightCustom;
  const { session, view, settings, send, toggleCue } = useCprSession();
  const [species, setSpecies] = useState<Species>('dog');
  const [massInput, setMassInput] = useState('');
  const [gasInput, setGasInput] = useState('');
  const [customDrug, setCustomDrug] = useState('');
  const [quality, setQuality] = useState<Quality>();
  const [taps, setTaps] = useState<readonly number[]>([]);
  const [showProtocol, setShowProtocol] = useState(false);

  const mass = parseDecimal(massInput, 2);
  const weight = mass !== undefined && mass > 0 ? mass : undefined;
  const gas = parseDecimal(gasInput, 1);
  const drugs = useMemo(() => calculateClrDrugs(species, weight), [species, weight]);
  const frequency = tapRate(taps);
  const running = session.status === 'active';
  const recentEvents = session.events.slice(-12).reverse();
  const text = { color: colors.text };
  const muted = { color: colors.textSecondary };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={{ flex: 1 }}>
      <ScrollView
        testID="cpr-screen"
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.titleGroup}>
          <Text style={[styles.kicker, muted]}>VETCALC · ПРЕДВАРИТЕЛЬНАЯ ВЕРСИЯ</Text>
          <Text accessibilityRole="header" style={[styles.title, text]}>
            Ассистент СЛР
          </Text>
          <Text style={muted}>Для проверки работы приложения. Не для клинического применения.</Text>
        </View>

        <CprDashboard
          colors={colors}
          session={session}
          view={view}
          settings={settings}
          toggleCue={toggleCue}
          onToggleTimer={() => send({ type: running ? 'pause' : 'start' })}
          onReset={() => send({ type: 'reset' })}
          eventCount={session.events.length}
          quality={quality}
          onToggleQuality={(mode) => {
            setQuality((old) => (old === mode ? undefined : mode));
            setTaps([]);
          }}
          frequency={frequency}
          onTap={() => {
            if (quality === undefined) return;
            const now = performance.now();
            setTaps((old) => appendTap(old, now, quality === 'compressions' ? 6000 : 36000));
          }}
          showProtocol={showProtocol}
          onToggleProtocol={() => setShowProtocol((old) => !old)}
        />

        {showProtocol && (
          <Card title="Локальный протокол" colors={colors}>
            <Text style={muted}>
              {clrSpeciesLabels[species]} ·{' '}
              {weight === undefined ? 'масса не указана' : `${weight} кг`} · данные никуда не
              отправляются.
            </Text>
            <EventRows records={session.events} colors={colors} />
          </Card>
        )}

        <Card title="Пациент" colors={colors}>
          <View style={styles.row}>
            {(['dog', 'cat'] as const).map((value) => (
              <Action
                key={value}
                colors={colors}
                active={value === species}
                selected={value === species}
                onPress={() => setSpecies(value)}
              >
                {clrSpeciesLabels[value]}
              </Action>
            ))}
          </View>
          <Field
            label="Масса, кг"
            value={massInput}
            setValue={setMassInput}
            colors={colors}
            decimal
          />
          {massInput !== '' && weight === undefined ? (
            <Text style={muted}>Укажи положительное число.</Text>
          ) : null}
        </Card>

        <Card title="Ритм" colors={colors}>
          <View style={styles.row}>
            {rhythmLabels.map((label) => (
              <Action
                key={label}
                colors={colors}
                onPress={() => send({ type: 'record', label, detail: 'Ритм' })}
              >
                {label}
              </Action>
            ))}
          </View>
          <Action
            colors={colors}
            onPress={() => {
              setTaps([]);
              send({ type: 'shock' });
            }}
          >
            Записать выполненный разряд
          </Action>
        </Card>

        <Card title="Углекислый газ" colors={colors}>
          <Field
            label="CO₂, мм рт. ст."
            value={gasInput}
            setValue={setGasInput}
            colors={colors}
            decimal
          />
          <Action
            colors={colors}
            disabled={gas === undefined}
            onPress={() => {
              if (gas === undefined) return;
              send({ type: 'record', label: 'Углекислый газ', detail: `${gas} мм рт. ст.` });
              setGasInput('');
            }}
          >
            Записать показатель
          </Action>
        </Card>

        <Card title="Препараты" colors={colors}>
          <Text style={muted}>
            Справочные данные перенесены из веб-версии. Клиническая проверка этой версии не
            проводилась.
          </Text>
          {weight === undefined ? (
            <Text style={muted}>Введи массу, чтобы показать расчёт.</Text>
          ) : null}
          {drugs
            .filter((drug) => drug.isAvailableForSpecies)
            .map(({ definition, amountLabel, volumeLabel }) => (
              <View
                key={definition.id}
                style={[styles.listItem, { borderColor: colors.buttonActiveBorder }]}
              >
                <Text style={[styles.itemTitle, text]}>{definition.label}</Text>
                {weight !== undefined ? (
                  <Text style={muted}>
                    {amountLabel} · {volumeLabel}
                  </Text>
                ) : null}
                <Action
                  colors={colors}
                  onPress={() =>
                    send({
                      type: 'record',
                      label: definition.label,
                      detail:
                        weight !== undefined
                          ? `Расчёт: ${amountLabel}; ${volumeLabel}`
                          : 'Без расчёта',
                    })
                  }
                >
                  Записать: {definition.label}
                </Action>
              </View>
            ))}
          <Field
            label="Другая запись о препарате"
            value={customDrug}
            setValue={setCustomDrug}
            colors={colors}
          />
          <Action
            colors={colors}
            disabled={!customDrug.trim()}
            onPress={() => {
              send({ type: 'record', label: customDrug, detail: 'Ручная запись' });
              setCustomDrug('');
            }}
          >
            Добавить запись
          </Action>
        </Card>

        <Card title="Журнал событий" colors={colors}>
          <EventRows records={recentEvents} colors={colors} />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

function EventRows({ records, colors }: { records: readonly SessionEvent[]; colors: Palette }) {
  if (records.length === 0)
    return <Text style={{ color: colors.textSecondary }}>Записей пока нет.</Text>;
  return records.map((event) => (
    <View key={event.id} style={[styles.listItem, { borderColor: colors.buttonActiveBorder }]}>
      <Text style={{ color: colors.textSecondary }}>
        {clockText(Math.floor(event.elapsedMs / 1000))} · цикл {event.cycle} ·{' '}
        {new Date(event.wallTime).toLocaleTimeString('ru-RU')}
      </Text>
      <Text style={[styles.itemTitle, { color: colors.text }]}>
        {event.label ?? eventLabels[event.kind]}
      </Text>
      {event.detail ? <Text style={{ color: colors.text }}>{event.detail}</Text> : null}
    </View>
  ));
}

const styles = StyleSheet.create({
  content: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
    gap: Spacing.three,
  },
  titleGroup: { gap: Spacing.two },
  kicker: { fontSize: 12, fontWeight: '700', letterSpacing: 0.7 },
  title: { fontSize: 29, fontWeight: '700' },
  heading: { fontSize: 19, fontWeight: '700' },
  card: { padding: Spacing.three, gap: Spacing.two, borderRadius: Spacing.three },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  button: {
    minHeight: 47,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: Spacing.two,
    borderWidth: 1,
    justifyContent: 'center',
  },
  field: { gap: Spacing.one },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 16,
  },
  itemTitle: { fontWeight: '700' },
  listItem: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: Spacing.two, gap: Spacing.one },
});
