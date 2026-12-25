import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  advanceRipples,
  createRippleBuffer,
  emitRipple,
  MAX_RIPPLES,
  shouldEmitRipple,
} from '../utils/liquidRipples';
import { detectSoftwareGl, scheduleAfterDraw } from '../three/webglUtils';

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform vec4 uRipples[${MAX_RIPPLES}];

  // Smooth procedural mercury wave height field
  float ambientWave(vec2 p, float t) {
    float h = 0.0;
    h += sin(p.x * 2.1 + t * 0.34 + sin(p.y * 1.4 - t * 0.22)) * 0.042;
    h += cos(p.y * 2.4 - t * 0.28 + cos(p.x * 1.6 + t * 0.19)) * 0.036;
    h += sin((p.x + p.y) * 1.7 + t * 0.23) * 0.024;
    return h;
  }

  float heightAt(vec2 uv, float aspect, float t) {
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    float h = ambientWave(p * 1.85, t);

    // Subtle localized cursor meniscus depression/wake
    vec2 m = (uMouse - 0.5) * vec2(aspect, 1.0);
    float md = length(p - m);
    h += exp(-md * md * 28.0) * 0.055 * cos(md * 26.0 - t * 2.4);

    // Expanding interactive liquid mercury ripples triggered by pointer trail
    for (int i = 0; i < ${MAX_RIPPLES}; i++) {
      vec4 rp = uRipples[i];
      if (rp.w > 0.001) {
        vec2 rc = (rp.xy - 0.5) * vec2(aspect, 1.0);
        float d = length(p - rc);
        float age = rp.z;
        float radius = age * 0.42;
        float band = exp(-pow((d - radius) * 11.5, 2.0));
        float decay = exp(-age * 1.45) * rp.w;
        float wave = sin((d - radius) * 44.0);
        h += band * wave * decay * 0.16;
      }
    }

    return h;
  }

  void main() {
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float eps = 0.0045;

    float hC = heightAt(vUv, aspect, uTime);
    float hX = heightAt(vUv + vec2(eps, 0.0), aspect, uTime);
    float hY = heightAt(vUv + vec2(0.0, eps), aspect, uTime);

    vec3 normal = normalize(vec3((hC - hX) * 18.0, (hC - hY) * 18.0, 1.0));
    vec3 viewDir = vec3(0.0, 0.0, 1.0);

    // Overhead key light glides softly with the cursor for liquid-mercury reflections
    vec3 keyPos = normalize(vec3((uMouse.x - 0.5) * 1.4 + 0.35, (uMouse.y - 0.5) * 1.2 + 0.45, 0.92));
    vec3 rimDir = normalize(vec3(-0.65, -0.55, 0.52));

    vec3 halfKey = normalize(keyPos + viewDir);
    vec3 halfRim = normalize(rimDir + viewDir);

    float specKey = pow(max(dot(normal, halfKey), 0.0), 42.0);
    float specBroad = pow(max(dot(normal, halfKey), 0.0), 10.0);
    float specRim = pow(max(dot(normal, halfRim), 0.0), 22.0);

    // Fresnel edge sheen
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);

    // Pure deep black base with subtle liquid silver specular ridges
    vec3 baseBlack = vec3(0.015, 0.015, 0.017);
    vec3 darkMercury = vec3(0.095, 0.098, 0.108);
    vec3 lightSilver = vec3(0.84, 0.86, 0.89);

    vec3 col = baseBlack;
    col += darkMercury * (specBroad * 0.55 + fresnel * 0.42);
    col += lightSilver * (specKey * 0.30 + specRim * 0.11);

    // Gentle edge vignette keeps focus crisp on typography
    vec2 vigUv = vUv - 0.5;
    float vig = 1.0 - dot(vigUv, vigUv) * 0.55;
    col *= clamp(vig, 0.45, 1.0);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function LiquidBackground() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: false,
        depth: false,
        stencil: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const getRatio = () => (isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.35));
    renderer.setPixelRatio(getRatio());
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const rippleBuffer = createRippleBuffer(MAX_RIPPLES);
    let rippleCursor = 0;

    // Seed two gentle opening ripples so first frame feels alive
    rippleCursor = emitRipple(rippleBuffer, rippleCursor, 0.62, 0.58, 0.55);
    rippleCursor = emitRipple(rippleBuffer, rippleCursor, 0.34, 0.36, 0.42);
    rippleBuffer[0].age = 0.35;
    rippleBuffer[1].age = 0.85;

    const rippleUniformArray = Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(-10, -10, 10, 0));

    const uniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
      uMouse: { value: new THREE.Vector2(0.58, 0.55) },
      uRipples: { value: rippleUniformArray },
    };

    const geo = new THREE.PlaneGeometry(2, 2);
    const mat = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      depthTest: false,
      depthWrite: false,
    });
    const quad = new THREE.Mesh(geo, mat);
    scene.add(quad);

    const mouseTarget = { x: 0.58, y: 0.55 };
    const mouseCurrent = { x: 0.58, y: 0.55 };
    let lastRippleX = -10;
    let lastRippleY = -10;
    let lastMoveTs = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      if (prefersReducedMotion) return;
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      const nx = e.clientX / w;
      const ny = 1 - e.clientY / h;
      mouseTarget.x = nx;
      mouseTarget.y = ny;

      const now = performance.now();
      const dtMove = Math.max((now - lastMoveTs) / 1000, 0.008);
      if (shouldEmitRipple(lastRippleX, lastRippleY, nx, ny, 0.036)) {
        const dist = Math.hypot(nx - lastRippleX, ny - lastRippleY);
        const speedNorm = lastRippleX < 0 ? 0.55 : Math.min(1.0, (dist / dtMove) * 0.42);
        rippleCursor = emitRipple(rippleBuffer, rippleCursor, nx, ny, speedNorm);
        lastRippleX = nx;
        lastRippleY = ny;
        lastMoveTs = now;
      }
    };

    let contextLost = false;
    const renderFrame = () => {
      if (contextLost) return;
      uniforms.uTime.value = elapsed;
      uniforms.uMouse.value.set(mouseCurrent.x, mouseCurrent.y);
      for (let i = 0; i < MAX_RIPPLES; i++) {
        const r = rippleBuffer[i];
        rippleUniformArray[i].set(r.x, r.y, r.age, r.strength);
      }
      renderer.render(scene, camera);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
      renderFrame();
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setPixelRatio(getRatio());
      renderer.setSize(w, h);
      uniforms.uResolution.value.set(w, h);
      if (prefersReducedMotion) renderFrame();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(Math.max((now - lastTs) / 1000, 0.001), 0.06);
      lastTs = now;

      elapsed += dt;
      advanceRipples(rippleBuffer, dt);

      const ease = 1 - Math.exp(-5.5 * dt);
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * ease;
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * ease;

      renderFrame();

      if (isSoftwareGl) {
        scheduleAfterDraw(
          renderer.getContext(),
          () => disposed,
          (id) => {
            timerId = id;
          },
          tick,
          95,
        );
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (prefersReducedMotion) {
      renderFrame();
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      geo.dispose();
      mat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="liquid-background"
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none bg-[#050505]"
    />
  );
}
