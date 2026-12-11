import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession, selectSession, transition } from '../src/features/cpr/domain/session.ts';
import { planCues } from '../src/features/cpr/domain/cues.ts';
import { parseDecimal, tapRate } from '../src/features/cpr/domain/inputs.ts';

const act = (session, type, now, extra = {}) =>
  transition(session, {
    type,
    now,
    wallTime: 10_000 - now,
    ...extra,
  });

test('monotonic countdown skips delayed ticks; explicit pause and resume preserve elapsed time', () => {
  const started = act(createSession(), 'start', 100);
  assert.equal(selectSession(started, 5100).elapsedMs, 5000);
  const paused = act(started, 'pause', 5100);
  assert.equal(selectSession(paused, 100000).elapsedMs, 5000);
  const resumed = act(paused, 'start', 100000);
  assert.equal(selectSession(resumed, 103000).elapsedMs, 8000);
  assert.equal(act(resumed, 'start', 103000), resumed);
});

test('phase positions change at exact boundaries, with cycle reset after the check', () => {
  const s = act(createSession(), 'start', 0);
  assert.equal(selectSession(s, 119_999).phase, 'compressions');
  assert.equal(selectSession(s, 119_999).remainingSeconds, 1);
  assert.equal(selectSession(s, 120_000).phase, 'pulse-check');
  assert.equal(selectSession(s, 129_999).cycle, 1);
  assert.equal(selectSession(s, 130_000).cycle, 2);
  assert.equal(selectSession(s, 130_000).phase, 'compressions');
});

test('interrupt pauses and never auto resumes, keeping an explicit journal entry', () => {
  const s = act(createSession(), 'start', 0);
  const interrupted = act(s, 'interrupt', 3400);
  assert.equal(interrupted.status, 'paused');
  assert.equal(interrupted.pauseReason, 'interruption');
  assert.equal(selectSession(interrupted, 123000).elapsedMs, 3400);
  assert.equal(interrupted.events.at(-1)?.kind, 'interrupt');
  assert.equal(act(interrupted, 'interrupt', 124000), interrupted);
});

test('shock recording cannot implicitly start an inactive session; a running session re-anchors the next cycle', () => {
  const idle = act(createSession(), 'shock', 0);
  assert.equal(idle.status, 'idle');
  assert.equal(idle.events.length, 1);
  const running = act(idle, 'start', 0);
  const next = act(running, 'shock', 30000);
  assert.deepEqual(selectSession(next, 30000), {
    elapsedMs: 30000,
    remainingSeconds: 120,
    cycle: 2,
    phase: 'compressions',
    phaseElapsedMs: 0,
  });
  assert.equal(next.events.at(-1)?.cycle, 1);
});

test('reset preserves journal order and stable event IDs even when elapsed and wall time go backward', () => {
  const first = act(createSession(), 'start', 0);
  const withLog = act(first, 'record', 42_000, { label: 'Заметка', detail: 'Первая' });
  const reset = act(withLog, 'reset', 42_000);
  const last = act(reset, 'record', 43_000, { label: 'Заметка', detail: 'Вторая' });
  assert.deepEqual(
    last.events.map((e) => e.id),
    [1, 2, 3, 4],
  );
  assert.equal(last.events[1]?.elapsedMs, 42_000);
  assert.equal(last.events[3]?.elapsedMs, 0);
  assert.equal(selectSession(reset, 44_000).elapsedMs, 0);
});

test('cues use the current phase only and never replay accumulated background ticks', () => {
  const before = { phase: 'compressions', cycle: 1, elapsedMs: 0 };
  const after = { phase: 'compressions', cycle: 3, elapsedMs: 277090 };
  const prefs = { rhythm: true, breath: true, voice: true };
  const output = planCues(before, after, prefs);
  assert.ok(output.length <= 3);
  assert.equal(output.filter((x) => x === 'rhythm').length, 1);
  assert.equal(output.filter((x) => x === 'breath').length, 1);
  assert.deepEqual(planCues(after, after, prefs), []);
  assert.deepEqual(planCues(after, { ...after, phase: 'pulse-check', elapsedMs: 381000 }, prefs), [
    'pulse-check',
  ]);
});

test('locale input and tap measurement are pure and reject invalid values', () => {
  assert.equal(parseDecimal('12,3', 1), 12.3);
  assert.equal(parseDecimal('0', 2), 0);
  for (const bad of ['', '.1', 'Infinity', '-1', '2e3', '4.321']) {
    assert.equal(parseDecimal(bad, 2), undefined);
  }
  assert.equal(tapRate([1000]), undefined);
  assert.equal(tapRate([1000, 1000]), undefined);
  assert.equal(tapRate([1000, 1500, 2000]), 120);
});

test('after skipped cycles, pulse check emits only the cue for the currently visible cycle', () => {
  const prior = { phase: 'pulse-check', cycle: 1, elapsedMs: 120000 };
  const current = { phase: 'pulse-check', cycle: 4, elapsedMs: 510002 };
  assert.deepEqual(planCues(prior, current, { rhythm: true, breath: true, voice: true }), [
    'pulse-check',
  ]);
});
