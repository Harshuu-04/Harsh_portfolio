export interface RippleImpulse {
  x: number;
  y: number;
  age: number;
  strength: number;
}

export const MAX_RIPPLES = 10;
export const RIPPLE_LIFETIME_SEC = 2.8;

export function createRippleBuffer(size = MAX_RIPPLES): RippleImpulse[] {
  return Array.from({ length: size }, () => ({
    x: -10,
    y: -10,
    age: RIPPLE_LIFETIME_SEC + 1,
    strength: 0,
  }));
}

export function emitRipple(
  buffer: RippleImpulse[],
  cursorIndex: number,
  x: number,
  y: number,
  speedNorm: number,
): number {
  const idx = ((cursorIndex % buffer.length) + buffer.length) % buffer.length;
  const strength = Math.min(1.0, Math.max(0.28, speedNorm));
  buffer[idx].x = x;
  buffer[idx].y = y;
  buffer[idx].age = 0;
  buffer[idx].strength = strength;
  return (idx + 1) % buffer.length;
}

export function advanceRipples(buffer: RippleImpulse[], dt: number): boolean {
  const safeDt = Math.min(Math.max(dt, 0), 0.1);
  let anyActive = false;
  for (let i = 0; i < buffer.length; i++) {
    const r = buffer[i];
    if (r.strength > 0) {
      r.age += safeDt;
      if (r.age >= RIPPLE_LIFETIME_SEC) {
        r.strength = 0;
        r.age = RIPPLE_LIFETIME_SEC + 1;
      } else {
        anyActive = true;
      }
    }
  }
  return anyActive;
}

export function shouldEmitRipple(
  lastX: number,
  lastY: number,
  nextX: number,
  nextY: number,
  minDistance = 0.032,
): boolean {
  const dx = nextX - lastX;
  const dy = nextY - lastY;
  return dx * dx + dy * dy >= minDistance * minDistance;
}
