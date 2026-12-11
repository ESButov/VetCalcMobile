import { CPR_TIMING, type CprPhase } from './session.ts';

export const TIMER_CONTROL_SIZE = 44;
const RAIL_GAP = 6;
const MAX_RING = 312;
const MIN_SIDE_RING = 200;

export function dashboardLayout(width: number, fontScale: number) {
  const railWidth = TIMER_CONTROL_SIZE + RAIL_GAP;
  const stacked = width < MIN_SIDE_RING + 2 * railWidth || fontScale > 1.3;
  const available = stacked ? width : width - 2 * railWidth;
  return { stacked, ringSize: Math.min(MAX_RING, Math.max(0, available)), railWidth };
}

export function phaseProgress(phase: CprPhase, phaseElapsedMs: number) {
  const duration = phase === 'compressions' ? CPR_TIMING.compressionsMs : CPR_TIMING.pulseCheckMs;
  return Math.min(1, Math.max(0, phaseElapsedMs / duration));
}
