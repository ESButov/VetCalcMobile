import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { Colors, Spacing } from '@/constants/theme';

import { BREATH_PERIOD_MS, RHYTHM_PERIOD_MS, type CueSettings } from './domain/cues';
import { dashboardLayout, phaseProgress, TIMER_CONTROL_SIZE } from './domain/dashboard';
import type { CprSession, CprView } from './domain/session';

type Palette = typeof Colors.lightCustom | typeof Colors.darkCustom;
export type Quality = 'compressions' | 'breathing';
type Icon =
  | 'play'
  | 'pause'
  | 'stop'
  | 'rhythm'
  | 'lungs'
  | 'voice'
  | 'gear'
  | 'protocol'
  | 'compression'
  | 'breathing';

const strokes: Record<Exclude<Icon, 'play' | 'pause' | 'stop'>, string> = {
  rhythm: 'M6 20h12L12 4 6 20Zm8-7 5-6m-9 13h4',
  lungs:
    'M11 4v6c-1-2-2-3-3-3-3 0-5 5-5 9 0 2 2 3 4 3l4-2v-7m2-6v6c1-2 2-3 3-3 3 0 5 5 5 9 0 2-2 3-4 3l-4-2v-7',
  voice: 'M3 9h4l4-4v14l-4-4H3V9Zm11 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12',
  gear: 'M10 3h4l.6 2.4 2 .8 2.1-1.3 2.8 2.8-1.3 2.1.8 2 2.3.6v3.2l-2.3.6-.8 2 1.3 2.1-2.8 2.8-2.1-1.3-2 .8-.6 2.3h-4l-.6-2.3-2-.8-2.1 1.3-2.8-2.8 1.3-2.1-.8-2L1 15.6v-3.2l2.2-.6.8-2-1.3-2.1 2.8-2.8 2.1 1.3 2-.8L10 3Z',
  protocol: 'M5 3h12l3 3v15H4V3h1Zm3 1v6h8V4m-8 17v-6h8v6',
  compression:
    'M12 12c-4-3-5-7-1-8 3-1 5 1 5 3 0 2-1 3-4 5Zm0 0c-2 1-7 5-7 7 0 2 2 3 4 2l3-4 3 4c2 1 4 0 4-2 0-2-5-6-7-7Z',
  breathing: 'M4 13a8 8 0 0 1 16 0M4 13H3v6h5v-6H4Zm16 0h1v6h-5v-6h4Z',
};

function ControlGlyph({ name, color }: { name: Icon; color: string }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox={name === 'gear' ? '0 1 24 26' : '0 0 24 24'}
      accessible={false}
    >
      {name === 'play' ? (
        <Path d="M8 5v14l11-7Z" fill={color} />
      ) : name === 'pause' ? (
        <Path d="M7 5h4v14H7zM14 5h4v14h-4z" fill={color} />
      ) : name === 'stop' ? (
        <Rect x={7} y={7} width={10} height={10} rx={1} fill={color} />
      ) : (
        <>
          <Path
            d={strokes[name]}
            fill="none"
            stroke={color}
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {name === 'gear' ? (
            <Circle cx={12} cy={14} r={3.5} fill="none" stroke={color} strokeWidth={1.8} />
          ) : null}
        </>
      )}
    </Svg>
  );
}

function IconButton({
  label,
  icon,
  colors,
  onPress,
  toggled,
  expanded,
  primary = false,
  round = false,
}: {
  label: string;
  icon: Icon;
  colors: Palette;
  onPress: () => void;
  toggled?: boolean;
  expanded?: boolean;
  primary?: boolean;
  round?: boolean;
}) {
  const active = toggled || expanded;
  return (
    <Pressable
      accessibilityRole={toggled === undefined ? 'button' : 'switch'}
      accessibilityLabel={label}
      aria-checked={toggled}
      aria-expanded={expanded}
      accessibilityState={{ checked: toggled, expanded }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          opacity: pressed ? 0.7 : 1,
          borderColor: active || primary ? colors.primarySecondary : colors.buttonActiveBorder,
          backgroundColor: primary
            ? colors.primary
            : active
              ? colors.buttonActiveBg
              : colors.background,
          borderRadius: round ? TIMER_CONTROL_SIZE / 2 : 13,
        },
      ]}
    >
      <ControlGlyph
        name={icon}
        color={primary ? '#082522' : active ? colors.primarySecondary : colors.textSecondary}
      />
    </Pressable>
  );
}

const cueLabels: { key: keyof CueSettings; label: string; icon: Icon }[] = [
  { key: 'rhythm', label: 'Метроном', icon: 'rhythm' },
  { key: 'breath', label: 'Дыхательные подсказки', icon: 'lungs' },
  { key: 'voice', label: 'Голосовые подсказки', icon: 'voice' },
];

function timeLabel(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export function CprDashboard({
  colors,
  session,
  view,
  settings,
  toggleCue,
  onToggleTimer,
  onReset,
  quality,
  onToggleQuality,
  onTap,
  frequency,
  eventCount,
  showProtocol,
  onToggleProtocol,
}: {
  colors: Palette;
  session: CprSession;
  view: CprView;
  settings: CueSettings;
  toggleCue: (key: keyof CueSettings) => void;
  onToggleTimer: () => void;
  onReset: () => void;
  quality?: Quality;
  onToggleQuality: (mode: Quality) => void;
  onTap: () => void;
  frequency?: number;
  eventCount: number;
  showProtocol: boolean;
  onToggleProtocol: () => void;
}) {
  const { fontScale } = useWindowDimensions();
  const [measured, setMeasured] = useState<number>();
  const [optionsOpen, setOptionsOpen] = useState(false);
  const stageWidth = measured ?? 308; // Keep static HTML and the hydration render identical.
  const { stacked, ringSize } = dashboardLayout(stageWidth, fontScale);
  const active = session.status === 'active';
  const timerAction = active ? 'Пауза' : session.status === 'paused' ? 'Продолжить' : 'Старт';
  const progress = phaseProgress(view.phase, view.phaseElapsedMs);
  const circum = 2 * Math.PI * 92;
  const ringAccent =
    view.phase === 'pulse-check'
      ? colors.background === Colors.darkCustom.background
        ? '#f0ae81'
        : '#963e21'
      : colors.primarySecondary;
  const measurements = [
    {
      label: 'компрессий/мин',
      value: settings.rhythm ? Math.round(60_000 / RHYTHM_PERIOD_MS) : '—',
    },
    { label: 'вдохов/мин', value: settings.breath ? Math.round(60_000 / BREATH_PERIOD_MS) : '—' },
    { label: 'событий', value: eventCount },
  ];

  return (
    <View
      testID="cpr-dashboard"
      style={[
        styles.dashboard,
        { backgroundColor: colors.backgroundAlt, borderColor: colors.buttonActiveBorder },
      ]}
    >
      <View
        testID="cpr-stage"
        onLayout={({ nativeEvent }) => setMeasured(nativeEvent.layout.width)}
        style={[styles.stage, { minHeight: ringSize }]}
      >
        <View testID="cpr-ring" style={[styles.ring, { width: ringSize, minHeight: ringSize }]}>
          <View
            pointerEvents="none"
            style={StyleSheet.absoluteFill}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Svg viewBox="0 0 200 200" width="100%" height="100%" accessible={false}>
              <Circle
                cx={100}
                cy={100}
                r={98}
                fill={colors.background}
                stroke={colors.buttonActiveBorder}
                strokeWidth={1}
              />
              <Circle
                cx={100}
                cy={100}
                r={92}
                fill="none"
                stroke={colors.buttonActiveBg}
                strokeWidth={12}
              />
              <Circle
                cx={100}
                cy={100}
                r={84}
                fill="none"
                stroke={colors.buttonActiveBorder}
                strokeWidth={1}
              />
              {progress > 0 ? (
                <Circle
                  cx={100}
                  cy={100}
                  r={92}
                  fill="none"
                  stroke={ringAccent}
                  strokeWidth={9}
                  strokeLinecap="round"
                  strokeDasharray={circum}
                  strokeDashoffset={(1 - progress) * circum}
                  transform="rotate(-90 100 100)"
                />
              ) : null}
            </Svg>
          </View>
          <View style={styles.timerContents}>
            <Text style={{ color: colors.textSecondary, fontWeight: '700', textAlign: 'center' }}>
              {view.phase === 'compressions' ? 'Компрессии' : 'Проверка пульса'}
            </Text>
            <Text
              testID="cpr-countdown"
              style={[
                styles.countdown,
                { color: colors.text, fontSize: Math.min(62, Math.max(34, ringSize * 0.214)) },
              ]}
            >
              {timeLabel(view.remainingSeconds)}
            </Text>
            <Text style={{ color: colors.textSecondary, fontWeight: '700' }}>
              Цикл {view.cycle}
            </Text>
            <View style={styles.timerControls}>
              <IconButton
                label={timerAction}
                icon={active ? 'pause' : 'play'}
                colors={colors}
                onPress={onToggleTimer}
                primary
                round
              />
              <IconButton
                label="Сбросить таймер"
                icon="stop"
                colors={colors}
                onPress={onReset}
                round
              />
            </View>
          </View>
        </View>

        <View
          testID="cpr-rail-left"
          style={stacked ? styles.inlineRail : [styles.sideRail, styles.leftRail]}
        >
          {cueLabels.map(({ key, label, icon }) => (
            <IconButton
              key={key}
              label={label}
              icon={icon}
              colors={colors}
              toggled={settings[key]}
              onPress={() => toggleCue(key)}
            />
          ))}
          {!stacked && <View style={styles.spacer} />}
          <IconButton
            label="Проверка компрессий"
            icon="compression"
            colors={colors}
            onPress={() => onToggleQuality('compressions')}
            expanded={quality === 'compressions'}
            round
          />
        </View>

        <View
          testID="cpr-rail-right"
          style={stacked ? styles.inlineRail : [styles.sideRail, styles.rightRail]}
        >
          <IconButton
            label="Параметры подсказок"
            icon="gear"
            colors={colors}
            expanded={optionsOpen}
            onPress={() => setOptionsOpen((open) => !open)}
          />
          <IconButton
            label={showProtocol ? 'Скрыть локальный протокол' : 'Показать локальный протокол'}
            icon="protocol"
            colors={colors}
            expanded={showProtocol}
            onPress={onToggleProtocol}
          />
          {!stacked && <View style={styles.spacer} />}
          <IconButton
            label="Проверка дыхания"
            icon="breathing"
            colors={colors}
            onPress={() => onToggleQuality('breathing')}
            expanded={quality === 'breathing'}
            round
          />
        </View>
      </View>

      <View style={[styles.stats, fontScale > 1.3 && styles.statsStacked]} testID="cpr-stats">
        {measurements.map(({ label, value }) => (
          <View key={label} style={[styles.stat, { backgroundColor: colors.background }]}>
            <Text style={[styles.statNumber, { color: colors.primarySecondary }]}>{value}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
          </View>
        ))}
      </View>

      {session.status === 'paused' ? (
        <Text
          accessibilityLiveRegion="polite"
          style={{ color: colors.textSecondary, textAlign: 'center' }}
        >
          {session.pauseReason === 'interruption'
            ? 'Сессия на паузе после прерывания. Продолжи вручную.'
            : 'Таймер на паузе'}
        </Text>
      ) : null}

      {optionsOpen && (
        <View
          style={[styles.detail, { backgroundColor: colors.background }]}
          testID="cpr-cue-panel"
        >
          <Text style={[styles.detailHeading, { color: colors.text }]}>Звуковые подсказки</Text>
          {cueLabels.map(({ key, label }) => (
            <Text key={key} style={{ color: colors.textSecondary }}>
              {label}: {settings[key] ? 'вкл.' : 'выкл.'}
            </Text>
          ))}
          <Text style={{ color: colors.textSecondary }}>
            Переключатели показывают настройки, а не наличие звука. Перед проверкой звука проверь
            режим устройства.
          </Text>
        </View>
      )}

      {quality !== undefined && (
        <View
          style={[styles.detail, { backgroundColor: colors.background }]}
          testID="cpr-quality-panel"
        >
          <Text style={[styles.detailHeading, { color: colors.text }]}>
            {quality === 'compressions' ? 'Измерение компрессий' : 'Измерение дыхания'}
          </Text>
          <Text accessibilityLiveRegion="polite" style={{ color: colors.textSecondary }}>
            {frequency === undefined ? 'Ожидание нажатий' : `Частота: ${frequency} в минуту`}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={onTap}
            style={[styles.tap, { borderColor: colors.buttonActiveBorder }]}
          >
            <Text style={{ color: colors.text, fontWeight: '700' }}>Отметить нажатие</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dashboard: { padding: 10, borderWidth: 1, borderRadius: 18, gap: Spacing.two },
  stage: { alignItems: 'center', width: '100%', gap: Spacing.two },
  ring: { justifyContent: 'center', alignItems: 'center', maxWidth: '100%' },
  timerContents: {
    alignItems: 'center',
    paddingHorizontal: '12%',
    paddingVertical: 8,
    gap: 4,
    width: '100%',
  },
  countdown: { fontWeight: '800', textAlign: 'center', fontVariant: ['tabular-nums'] },
  timerControls: { flexDirection: 'row', gap: 8, marginTop: 4 },
  iconButton: {
    width: TIMER_CONTROL_SIZE,
    minHeight: TIMER_CONTROL_SIZE,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideRail: { position: 'absolute', top: 0, bottom: 6, gap: 5, justifyContent: 'flex-start' },
  leftRail: { left: 0 },
  rightRail: { right: 0 },
  inlineRail: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 8 },
  spacer: { flex: 1 },
  stats: { flexDirection: 'row', gap: 6 },
  statsStacked: { flexWrap: 'wrap' },
  stat: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 86,
    minWidth: 0,
    minHeight: 55,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 5,
    borderRadius: 12,
  },
  statNumber: { fontWeight: '800', fontSize: 21, fontVariant: ['tabular-nums'] },
  statLabel: { textAlign: 'center', fontWeight: '600', fontSize: 11 },
  detail: { gap: 6, padding: 10, borderRadius: 10 },
  detailHeading: { fontWeight: '700' },
  tap: {
    alignSelf: 'flex-start',
    justifyContent: 'center',
    borderWidth: 1,
    paddingHorizontal: 10,
    minHeight: 44,
    borderRadius: 10,
  },
});
