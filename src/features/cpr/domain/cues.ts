import type { CprPhase } from './session.ts';

export const RHYTHM_PERIOD_MS = 60_000 / 110;
export const BREATH_PERIOD_MS = 60_000 / 10;
export type Cue = 'rhythm' | 'breath' | 'start-compressions' | 'new-cycle' | 'pulse-check';
export type CueSettings = { rhythm: boolean; breath: boolean; voice: boolean };
type Position = { elapsedMs: number; phase: CprPhase; cycle: number; phaseElapsedMs?: number };

export function planCues(previous: Position, next: Position, enabled: CueSettings): Cue[] {
  if (
    previous.phase === next.phase &&
    previous.cycle === next.cycle &&
    previous.elapsedMs === next.elapsedMs
  ) {
    return [];
  }
  if (next.phase === 'pulse-check') {
    return !enabled.voice || (previous.phase === next.phase && previous.cycle === next.cycle)
      ? []
      : ['pulse-check'];
  }

  const newCycle = previous.cycle !== next.cycle || previous.phase !== next.phase;
  const before = newCycle ? 0 : (previous.phaseElapsedMs ?? previous.elapsedMs);
  const after = next.phaseElapsedMs ?? next.elapsedMs;
  const passedBeat = (period: number) => Math.floor(after / period) > Math.floor(before / period);
  const cues: Cue[] = [];
  if (newCycle && enabled.voice) cues.push('new-cycle');
  if (enabled.rhythm && (newCycle || passedBeat(RHYTHM_PERIOD_MS))) cues.push('rhythm');
  if (enabled.breath && passedBeat(BREATH_PERIOD_MS)) cues.push('breath');
  return cues;
}
