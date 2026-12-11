export const CPR_TIMING = { compressionsMs: 120_000, pulseCheckMs: 10_000 } as const;

export type CprPhase = 'compressions' | 'pulse-check';
export type EventKind = 'start' | 'pause' | 'interrupt' | 'reset' | 'shock' | 'record';

export type SessionEvent = Readonly<{
  id: number;
  kind: EventKind;
  cycle: number;
  elapsedMs: number;
  wallTime: number;
  label?: string;
  detail?: string;
}>;

type Common = Readonly<{
  accumulatedMs: number;
  cycleStartMs: number;
  cycleBase: number;
  events: readonly SessionEvent[];
  nextId: number;
}>;

export type CprSession = Common &
  (
    | { status: 'idle' }
    | { status: 'active'; startedAt: number }
    | { status: 'paused'; pauseReason: 'manual' | 'interruption' }
  );

export type CprView = Readonly<{
  elapsedMs: number;
  cycle: number;
  remainingSeconds: number;
  phase: CprPhase;
  phaseElapsedMs: number;
}>;

type Moment = { now: number; wallTime: number };
export type SessionAction = Moment &
  (
    | { type: 'start' | 'pause' | 'interrupt' | 'reset' }
    | { type: 'record'; label: string; detail?: string }
    | { type: 'shock'; detail?: string }
  );

export function createSession(): CprSession {
  return { status: 'idle', accumulatedMs: 0, cycleStartMs: 0, cycleBase: 1, events: [], nextId: 1 };
}

export function selectSession(session: CprSession, now: number): CprView {
  const runningMs = session.status === 'active' ? Math.max(0, now - session.startedAt) : 0;
  const elapsedMs = session.accumulatedMs + runningMs;
  const sinceCycle = Math.max(0, elapsedMs - session.cycleStartMs);
  const cycleMs = CPR_TIMING.compressionsMs + CPR_TIMING.pulseCheckMs;
  const position = sinceCycle % cycleMs;
  const phase = position < CPR_TIMING.compressionsMs ? 'compressions' : 'pulse-check';
  const phaseEnd = phase === 'compressions' ? CPR_TIMING.compressionsMs : cycleMs;
  return {
    elapsedMs,
    cycle: session.cycleBase + Math.floor(sinceCycle / cycleMs),
    remainingSeconds: Math.ceil((phaseEnd - position) / 1000),
    phase,
    phaseElapsedMs: phase === 'compressions' ? position : position - CPR_TIMING.compressionsMs,
  };
}

export function transition(session: CprSession, action: SessionAction): CprSession {
  if (
    (action.type === 'start' && session.status === 'active') ||
    ((action.type === 'pause' || action.type === 'interrupt') && session.status !== 'active')
  ) {
    return session;
  }
  if (action.type === 'record' && !action.label.trim()) return session;

  const when = selectSession(session, action.now);
  const event: SessionEvent = {
    id: session.nextId,
    kind: action.type,
    cycle: when.cycle,
    elapsedMs: when.elapsedMs,
    wallTime: action.wallTime,
    ...(action.type === 'record' ? { label: action.label.trim(), detail: action.detail } : {}),
    ...(action.type === 'shock' ? { detail: action.detail } : {}),
  };
  const events = [...session.events, event];
  const nextId = session.nextId + 1;
  const current: Common = {
    accumulatedMs: when.elapsedMs,
    cycleStartMs: session.cycleStartMs,
    cycleBase: session.cycleBase,
    events,
    nextId,
  };

  switch (action.type) {
    case 'start':
      return { ...current, status: 'active', startedAt: action.now };
    case 'pause':
    case 'interrupt':
      return {
        ...current,
        status: 'paused',
        pauseReason: action.type === 'interrupt' ? 'interruption' : 'manual',
      };
    case 'reset':
      return { ...createSession(), events, nextId };
    case 'shock':
      return session.status === 'active'
        ? {
            ...current,
            status: 'active',
            startedAt: action.now,
            cycleStartMs: when.elapsedMs,
            cycleBase: when.cycle + 1,
          }
        : { ...session, events, nextId };
    case 'record':
      return { ...session, events, nextId };
  }
}
