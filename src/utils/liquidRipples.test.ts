import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceRipples,
  createRippleBuffer,
  emitRipple,
  MAX_RIPPLES,
  shouldEmitRipple,
} from './liquidRipples';

test('createRippleBuffer allocates inactive slots of expected length', () => {
  const buf = createRippleBuffer();
  assert.equal(buf.length, MAX_RIPPLES);
  assert.equal(buf[0].strength, 0);
});

test('emitRipple writes coordinates, clamps strength, and wraps ring index', () => {
  const buf = createRippleBuffer(3);
  let idx = emitRipple(buf, 0, 0.25, 0.75, 2.5);
  assert.equal(idx, 1);
  assert.equal(buf[0].x, 0.25);
  assert.equal(buf[0].y, 0.75);
  assert.equal(buf[0].strength, 1.0);
  assert.equal(buf[0].age, 0);

  idx = emitRipple(buf, 2, 0.5, 0.5, 0.05);
  assert.equal(idx, 0);
  assert.equal(buf[2].strength, 0.28);
});

test('advanceRipples ages active impulses and deactivates expired ripples', () => {
  const buf = createRippleBuffer(2);
  emitRipple(buf, 0, 0.5, 0.5, 0.8);
  assert.equal(advanceRipples(buf, 0.05), true);
  assert.ok(Math.abs(buf[0].age - 0.05) < 1e-6);

  // Per-frame dt clamp caps large jumps to 0.1s
  advanceRipples(buf, 1.0);
  assert.ok(Math.abs(buf[0].age - 0.15) < 1e-6);

  // Stepping until lifetime expires clears the slot
  let active = true;
  for (let i = 0; i < 35; i++) {
    active = advanceRipples(buf, 0.1);
  }
  assert.equal(active, false);
  assert.equal(buf[0].strength, 0);
});

test('shouldEmitRipple filters micro-jitter and passes real pointer movement', () => {
  assert.equal(shouldEmitRipple(0.5, 0.5, 0.51, 0.51, 0.032), false);
  assert.equal(shouldEmitRipple(0.5, 0.5, 0.56, 0.5, 0.032), true);
});
