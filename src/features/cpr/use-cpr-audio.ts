import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useCallback, useEffect, useRef } from 'react';

import type { Cue } from './domain/cues';

const rhythmAsset: number = require('@/assets/cpr/rhythm.wav');
const breathAsset: number = require('@/assets/cpr/breath.wav');
const prompts = {
  'start-compressions': 'Начало компрессий.',
  'new-cycle': 'Новый цикл компрессий.',
  'pulse-check': 'Проверка пульса.',
};

function makePlayer(asset: number): AudioPlayer | undefined {
  try {
    return createAudioPlayer(asset);
  } catch {
    // A native driver or browser can make sound unavailable.
    return undefined;
  }
}

export function useCprAudio() {
  const players = useRef<{ rhythm?: AudioPlayer; breath?: AudioPlayer }>({});
  const epoch = useRef(0);

  const stop = useCallback(() => {
    epoch.current += 1;
    for (const player of Object.values(players.current)) {
      try {
        player?.pause();
      } catch {
        // Audio is optional; the visual timer and journal remain usable.
      }
    }
    void Speech.stop().catch(() => undefined);
  }, []);

  useEffect(() => {
    // Expo Audio on web requires the browser's Audio constructor; do not instantiate during SSR.
    const loaded = { rhythm: makePlayer(rhythmAsset), breath: makePlayer(breathAsset) };
    players.current = loaded;
    return () => {
      stop();
      players.current = {};
      for (const player of Object.values(loaded)) player?.remove();
    };
  }, [stop]);

  const play = useCallback((cue: Cue) => {
    if (cue !== 'rhythm' && cue !== 'breath') {
      try {
        Speech.speak(prompts[cue], { language: 'ru-RU' });
      } catch {
        // A device may not provide speech synthesis.
      }
      return;
    }
    const player = players.current[cue];
    if (!player) return;
    const attempt = epoch.current;
    try {
      if (!player.isLoaded) return;
      void player
        .seekTo(0)
        .then(() => {
          if (epoch.current === attempt) player.play();
        })
        .catch(() => undefined);
    } catch {
      // A device or browser may block playback.
    }
  }, []);

  return { play, stop };
}
