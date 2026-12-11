import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { planCues, type CueSettings } from './domain/cues';
import {
  createSession,
  selectSession,
  transition,
  type CprSession,
  type CprView,
  type SessionAction,
} from './domain/session';
import { useCprAudio } from './use-cpr-audio';

type Untimed<A> = A extends SessionAction ? Omit<A, 'now' | 'wallTime'> : never;
type Controls = Untimed<SessionAction>;

const initialSettings: CueSettings = { rhythm: true, breath: true, voice: false };
const clock = () => performance.now();

export function useCprSession() {
  const [session, setSession] = useState(createSession);
  const sessionRef = useRef<CprSession>(session);
  const [view, setView] = useState<CprView>(() => selectSession(session, 0));
  const [settings, setSettings] = useState<CueSettings>(initialSettings);
  const settingsRef = useRef(initialSettings);
  const lastCue = useRef<CprView | undefined>(undefined);
  const { play, stop } = useCprAudio();

  const send = useCallback(
    (input: Controls) => {
      const now = clock();
      const next = transition(sessionRef.current, { ...input, now, wallTime: Date.now() });
      if (next === sessionRef.current) return;
      sessionRef.current = next;
      setSession(next);
      const projection = selectSession(next, now);
      setView(projection);
      if (next.status !== 'active') {
        lastCue.current = undefined;
        stop();
      } else if (input.type === 'start' || input.type === 'shock') {
        if (input.type === 'shock') stop();
        lastCue.current = projection;
        if (projection.phase === 'compressions') {
          if (settingsRef.current.rhythm) play('rhythm');
          if (settingsRef.current.voice) {
            play(input.type === 'shock' ? 'new-cycle' : 'start-compressions');
          }
        }
      }
    },
    [play, stop],
  );

  useFocusEffect(
    useCallback(() => {
      const interrupt = () => send({ type: 'interrupt' });
      const subscription = AppState.addEventListener('change', (state) => {
        if (state !== 'active') interrupt();
      });
      const blur =
        Platform.OS === 'android' ? AppState.addEventListener('blur', interrupt) : undefined;
      return () => {
        subscription.remove();
        blur?.remove();
        interrupt();
        stop();
      };
    }, [send, stop]),
  );

  const active = session.status === 'active';
  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => {
      const current = sessionRef.current;
      if (current.status !== 'active') return;
      const next = selectSession(current, clock());
      const previous = lastCue.current;
      lastCue.current = next;
      if (previous !== undefined) {
        for (const cue of planCues(previous, next, settingsRef.current)) play(cue);
      }
      setView((old) =>
        old.phase === next.phase &&
        old.cycle === next.cycle &&
        old.remainingSeconds === next.remainingSeconds &&
        Math.floor(old.elapsedMs / 1000) === Math.floor(next.elapsedMs / 1000)
          ? old
          : next,
      );
    }, 40);
    return () => clearInterval(interval);
  }, [active, play]);

  const toggleCue = useCallback(
    (key: keyof CueSettings) => {
      const next = { ...settingsRef.current, [key]: !settingsRef.current[key] };
      settingsRef.current = next;
      setSettings(next);
      if (!next[key]) stop();
    },
    [stop],
  );

  return { session, view, settings, send, toggleCue };
}
