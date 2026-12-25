export type SculptureMode = 'cluster' | 'monolith' | 'wireframe';

export interface RotationState {
  rotX: number;
  rotY: number;
  velX: number;
  velY: number;
}

export interface NodeOffset {
  x: number;
  y: number;
  z: number;
}

export interface ModePose {
  /** Radial multiplier for the 3-node triangle separation */
  clusterSpread: number;
  /** Target node positions in cluster local space */
  nodes: [NodeOffset, NodeOffset, NodeOffset];
  /** Scale of the central monolith stack */
  monolithScale: number;
  /** Opacity target for solid metallic/glass shells */
  shellOpacity: number;
  /** Opacity target for precision structural wireframe edges */
  wireOpacity: number;
  /** Vertical alignment offset of the orbital gimbal rings */
  ringSpread: number;
}

export const MODE_POSES: Record<SculptureMode, ModePose> = {
  cluster: {
    clusterSpread: 1.0,
    nodes: [
      { x: 0, y: 1.05, z: 0.14 },
      { x: -1.04, y: -0.66, z: 0.24 },
      { x: 1.06, y: -0.60, z: -0.30 },
    ],
    monolithScale: 0.001,
    shellOpacity: 1.0,
    wireOpacity: 0.72,
    ringSpread: 1.0,
  },
  monolith: {
    clusterSpread: 0.25,
    nodes: [
      { x: 0, y: 0.92, z: 0 },
      { x: 0, y: 0.0, z: 0 },
      { x: 0, y: -0.92, z: 0 },
    ],
    monolithScale: 1.0,
    shellOpacity: 1.0,
    wireOpacity: 0.42,
    ringSpread: 0.52,
  },
  wireframe: {
    clusterSpread: 1.18,
    nodes: [
      { x: 0, y: 1.20, z: 0.22 },
      { x: -1.16, y: -0.78, z: -0.26 },
      { x: 1.18, y: -0.68, z: 0.34 },
    ],
    monolithScale: 0.001,
    shellOpacity: 0.08,
    wireOpacity: 1.0,
    ringSpread: 1.26,
  },
};

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function expDamp(current: number, target: number, lambda: number, dt: number): number {
  const safeDt = clamp(dt, 0, 0.1);
  return current + (target - current) * (1 - Math.exp(-lambda * safeDt));
}

/**
 * Advances angular velocity & rotation with smooth inertia, idle drift, and vertical bounds.
 */
export function stepRotationInertia(
  state: RotationState,
  dt: number,
  isDragging: boolean,
  idleDriftRadPerSec = 0.18,
): RotationState {
  const safeDt = clamp(dt, 0, 0.06);
  let { rotX, rotY, velX, velY } = state;

  if (!isDragging) {
    rotY += (velY + idleDriftRadPerSec) * safeDt;
    rotX += velX * safeDt;

    const damping = Math.exp(-4.2 * safeDt);
    velX *= damping;
    velY *= damping;

    if (Math.abs(velX) < 0.0005) velX = 0;
    if (Math.abs(velY) < 0.0005) velY = 0;
  }

  // Keep pitch comfortable while allowing full horizontal spin
  rotX = clamp(rotX, -1.15, 1.15);

  return { rotX, rotY, velX, velY };
}

/**
 * Maps normalized pointer coordinates (-1..1) to subtle clamped gimbal tilt in radians.
 */
export function computePointerTilt(nx: number, ny: number, maxAngle = 0.2): { tiltX: number; tiltY: number } {
  const cx = clamp(nx, -1, 1);
  const cy = clamp(ny, -1, 1);
  return {
    tiltX: cy * maxAngle,
    tiltY: cx * maxAngle,
  };
}

/**
 * Computes the tactile "reconcile pulse" expansion curve.
 * Rapid crisp expansion outward followed by damped harmonic snap-back into alignment.
 * @param progress Elapsed seconds since pulse trigger (0..1.4s)
 */
export function computeReconcilePulse(progress: number): {
  expansion: number;
  rippleScale: number;
  rippleOpacity: number;
  active: boolean;
} {
  const duration = 1.25;
  if (progress <= 0 || progress >= duration) {
    return { expansion: 0, rippleScale: 0.2, rippleOpacity: 0, active: false };
  }

  const t = progress / duration;
  // Critically-underdamped impulse: bursts outward to ~0.38 then gently snaps back & settles
  const envelope = Math.exp(-5.4 * t);
  const wave = Math.sin(t * Math.PI * 2.5);
  const expansion = envelope * wave * 0.44;

  // Expanding crisp wireframe ripple ring
  const eased = 1 - Math.pow(1 - t, 3);
  const rippleScale = 0.35 + eased * 2.65;
  const rippleOpacity = Math.max(0, (1 - t) * (1 - t) * 0.85);

  return { expansion, rippleScale, rippleOpacity, active: true };
}

/**
 * Distinguishes a quick tap/click (triggers pulse) from an intentional drag orbit.
 */
export function isClickGesture(travelPx: number, elapsedMs: number, maxTravel = 8, maxDuration = 420): boolean {
  return travelPx <= maxTravel && elapsedMs <= maxDuration;
}
