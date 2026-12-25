import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clamp,
  computePointerTilt,
  computeReconcilePulse,
  expDamp,
  isClickGesture,
  MODE_POSES,
  stepRotationInertia,
} from './sculpturePhysics';

test('clamp restricts numbers to inclusive range', () => {
  assert.equal(clamp(5, 0, 3), 3);
  assert.equal(clamp(-2, 0, 3), 0);
  assert.equal(clamp(1.5, 0, 3), 1.5);
});

test('expDamp approaches target smoothly and monotonically', () => {
  const step1 = expDamp(0, 10, 8, 0.016);
  const step2 = expDamp(step1, 10, 8, 0.016);
  assert.ok(step1 > 0 && step1 < 10);
  assert.ok(step2 > step1 && step2 < 10);
});

test('stepRotationInertia decays angular velocity and clamps vertical pitch', () => {
  const initial = { rotX: 1.5, rotY: 0, velX: 2.0, velY: 3.0 };
  const next = stepRotationInertia(initial, 0.05, false, 0.18);
  assert.equal(next.rotX, 1.15);
  assert.ok(next.rotY > 0);
  assert.ok(next.velX < initial.velX);
  assert.ok(next.velY < initial.velY);
});

test('stepRotationInertia does not apply idle drift while actively dragging', () => {
  const initial = { rotX: 0.2, rotY: 0.5, velX: 1.2, velY: -0.8 };
  const next = stepRotationInertia(initial, 0.016, true, 0.25);
  assert.equal(next.rotX, initial.rotX);
  assert.equal(next.rotY, initial.rotY);
});

test('computePointerTilt clamps pointer coordinates cleanly', () => {
  const maxed = computePointerTilt(3.5, -2.0, 0.2);
  assert.equal(maxed.tiltY, 0.2);
  assert.equal(maxed.tiltX, -0.2);
  const center = computePointerTilt(0, 0, 0.2);
  assert.equal(center.tiltX, 0);
  assert.equal(center.tiltY, 0);
});

test('computeReconcilePulse expands outward then settles inactive', () => {
  const start = computeReconcilePulse(0);
  assert.equal(start.active, false);

  const burst = computeReconcilePulse(0.18);
  assert.equal(burst.active, true);
  assert.ok(burst.expansion > 0.05, `Expected positive expansion, got ${burst.expansion}`);
  assert.ok(burst.rippleScale > 0.5);
  assert.ok(burst.rippleOpacity > 0.1);

  const end = computeReconcilePulse(1.4);
  assert.equal(end.active, false);
  assert.equal(end.expansion, 0);
  assert.equal(end.rippleOpacity, 0);
});

test('isClickGesture separates taps from intentional drags', () => {
  assert.equal(isClickGesture(3, 180), true);
  assert.equal(isClickGesture(24, 180), false);
  assert.equal(isClickGesture(4, 700), false);
});

test('MODE_POSES define distinct architectural configurations', () => {
  assert.ok(MODE_POSES.cluster.shellOpacity > 0.9);
  assert.ok(MODE_POSES.monolith.monolithScale > 0.9);
  assert.ok(MODE_POSES.wireframe.shellOpacity < 0.2);
  assert.equal(MODE_POSES.wireframe.wireOpacity, 1.0);
});
