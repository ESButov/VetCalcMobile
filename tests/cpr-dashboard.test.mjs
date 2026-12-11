import assert from 'node:assert/strict';
import test from 'node:test';
import { dashboardLayout, phaseProgress } from '../src/features/cpr/domain/dashboard.ts';

test('normal phones fit two 44-point control rails without covering the timer', () => {
  for (const width of [300, 330, 369, 550]) {
    const design = dashboardLayout(width, 1);
    assert.equal(design.stacked, false);
    assert.ok(design.ringSize + 2 * design.railWidth <= width);
  }
});

test('narrow screens and large text stack the controls below the ring', () => {
  for (const [width, fontScale] of [
    [264, 1],
    [330, 1.5],
    [500, 2],
  ]) {
    const design = dashboardLayout(width, fontScale);
    assert.equal(design.stacked, true);
    assert.ok(design.ringSize <= width);
  }
});

test('the progress ring restarts at each phase and clamps drawing to the phase', () => {
  assert.equal(phaseProgress('compressions', -1), 0);
  assert.equal(phaseProgress('compressions', 60_000), 0.5);
  assert.equal(phaseProgress('compressions', 130_000), 1);
  assert.equal(phaseProgress('pulse-check', 0), 0);
  assert.equal(phaseProgress('pulse-check', 5000), 0.5);
});
