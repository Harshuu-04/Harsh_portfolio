import { useEffect, useRef, useState } from 'react';

type BotBehavior = 'walk' | 'sit' | 'hop' | 'peek' | 'react';

interface SectionDef {
  id: string;
  label: string;
}

const SECTIONS: SectionDef[] = [
  { id: 'top', label: '>_ HOME' },
  { id: 'about', label: '>_ ABOUT' },
  { id: 'work', label: '>_ WORK' },
  { id: 'experience', label: '>_ EXP' },
  { id: 'research', label: '>_ PAPER' },
  { id: 'certifications', label: '>_ CERTS' },
  { id: 'education', label: '>_ EDU' },
  { id: 'skills', label: '>_ STACK' },
  { id: 'contact', label: '>_ PING' },
];

const BOT_STYLES = `
@keyframes mtb-cursor-blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.12; }
}
@keyframes mtb-crt-flicker {
  0% { opacity: 0.25; filter: contrast(1.4); }
  22% { opacity: 0.92; filter: contrast(1.1); }
  38% { opacity: 0.35; }
  62% { opacity: 1; }
  78% { opacity: 0.72; }
  100% { opacity: 1; filter: contrast(1); }
}
@keyframes mtb-scan-sweep {
  0% { transform: translateY(-10px); opacity: 0.9; }
  100% { transform: translateY(34px); opacity: 0; }
}
@keyframes mtb-antenna-pulse {
  0%, 100% { opacity: 0.65; }
  50% { opacity: 1; }
}
.mtb-cursor {
  animation: mtb-cursor-blink 1.05s steps(1, end) infinite;
}
.mtb-flicker {
  animation: mtb-crt-flicker 260ms ease-out 1;
}
.mtb-scan-sweep {
  animation: mtb-scan-sweep 320ms ease-out 1 forwards;
}
.mtb-antenna-tip {
  animation: mtb-antenna-pulse 2.4s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .mtb-cursor,
  .mtb-flicker,
  .mtb-scan-sweep,
  .mtb-antenna-tip {
    animation: none !important;
  }
}
`;

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function getBotMetrics(vw: number) {
  const isMobile = vw < 768;
  return {
    isMobile,
    isTablet: vw >= 768 && vw < 1160,
    width: isMobile ? 84 : 108,
    height: isMobile ? 81 : 104,
  };
}

function pickSafeDestination(
  vw: number,
  vh: number,
  preferEdge: 'any' | 'bottom' | 'side',
  currentX: number,
  currentY: number,
): { x: number; y: number } {
  const { isMobile, isTablet, width, height } = getBotMetrics(vw);
  const topSafe = 82;
  const bottomSafe = vh - height - (isMobile ? 12 : 18);
  const leftSafe = isMobile ? 10 : 16;
  const rightSafe = vw - width - (isMobile ? 10 : 16);

  // Mobile: stay near bottom corners/edge so text is never covered
  if (isMobile) {
    const pickLeft = Math.random() < 0.5;
    const x = pickLeft
      ? leftSafe + Math.random() * Math.max(8, (rightSafe - leftSafe) * 0.28)
      : rightSafe - Math.random() * Math.max(8, (rightSafe - leftSafe) * 0.28);
    const y = bottomSafe - Math.random() * 14;
    return { x: clamp(x, leftSafe, rightSafe), y: clamp(y, topSafe, bottomSafe) };
  }

  // Tablet: keep near side rims or bottom edge
  if (isTablet) {
    const zone = preferEdge === 'bottom' ? 2 : Math.floor(Math.random() * 3);
    if (zone === 0) {
      return {
        x: leftSafe,
        y: clamp(topSafe + 40 + Math.random() * Math.max(40, bottomSafe - topSafe - 40), topSafe, bottomSafe),
      };
    }
    if (zone === 1) {
      return {
        x: rightSafe,
        y: clamp(topSafe + 40 + Math.random() * Math.max(40, bottomSafe - topSafe - 40), topSafe, bottomSafe),
      };
    }
    return {
      x: clamp(leftSafe + Math.random() * Math.max(10, rightSafe - leftSafe), leftSafe, rightSafe),
      y: bottomSafe,
    };
  }

  // Desktop: creatively roam along left/right side margins, corners, and bottom divider rail
  const maxContentW = 1280;
  const sideMarginW = Math.max(0, (vw - maxContentW) / 2);
  const canUseOuterGutter = sideMarginW >= width + 24;

  const pickBand = (): { x: number; y: number } => {
    const modeRoll = Math.random();

    // Sit/scamper near bottom edge rail (anywhere across width)
    if (preferEdge === 'bottom' || modeRoll < 0.28) {
      return {
        x: leftSafe + Math.random() * Math.max(20, rightSafe - leftSafe),
        y: bottomSafe - Math.random() * 10,
      };
    }

    // Left or right rim / outer gutter
    const useLeft = modeRoll < 0.64;
    const xOffset = canUseOuterGutter
      ? Math.random() * Math.max(8, sideMarginW - width - 16)
      : Math.random() * 18;
    const x = useLeft ? leftSafe + xOffset : rightSafe - xOffset;
    const y = topSafe + 24 + Math.random() * Math.max(40, bottomSafe - topSafe - 28);
    return { x, y };
  };

  // Pick a target at least somewhat distinct from current spot
  for (let attempt = 0; attempt < 4; attempt++) {
    const cand = pickBand();
    if (Math.hypot(cand.x - currentX, cand.y - currentY) > 120) {
      return { x: clamp(cand.x, leftSafe, rightSafe), y: clamp(cand.y, topSafe, bottomSafe) };
    }
  }
  const fallback = pickBand();
  return {
    x: clamp(fallback.x, leftSafe, rightSafe),
    y: clamp(fallback.y, topSafe, bottomSafe),
  };
}

/**
 * Autonomous Mini Terminal Bot (`>_` Walker) — self-contained React + inline SVG/CSS.
 * To remove: delete this file and remove `<ScrollMascot />` from `src/App.tsx`.
 */
export function ScrollMascot() {
  const actorRef = useRef<HTMLDivElement | null>(null);
  const chassisRef = useRef<SVGGElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const antennaRef = useRef<SVGGElement | null>(null);
  const toggleLeverRef = useRef<SVGLineElement | null>(null);
  const leftHipRef = useRef<SVGGElement | null>(null);
  const leftKneeRef = useRef<SVGGElement | null>(null);
  const rightHipRef = useRef<SVGGElement | null>(null);
  const rightKneeRef = useRef<SVGGElement | null>(null);

  const [sectionLabel, setSectionLabel] = useState<string>(SECTIONS[0].label);
  const [overrideLabel, setOverrideLabel] = useState<string | null>(null);
  const [expression, setExpression] = useState<string>('·_·');
  const [flickerNonce, setFlickerNonce] = useState<number>(0);
  const [hidden, setHidden] = useState<boolean>(false);

  const overrideTimerRef = useRef<number | null>(null);
  const reactFnRef = useRef<((kind: 'hover' | 'click') => void) | null>(null);
  const lastSectionIdRef = useRef<string>(SECTIONS[0].id);

  // 1. Section-aware screen updates via IntersectionObserver
  useEffect(() => {
    const ratios = new Map<string, number>();

    const applyBestSection = () => {
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
      let bestId = lastSectionIdRef.current;

      if (nearBottom) {
        bestId = 'contact';
      } else {
        let bestRatio = -1;
        for (const sec of SECTIONS) {
          const r = ratios.get(sec.id) ?? 0;
          if (r > bestRatio) {
            bestRatio = r;
            bestId = sec.id;
          }
        }
        if (bestRatio <= 0) {
          // Fallback if between thresholds on very fast jump
          const probe = window.innerHeight * 0.4;
          for (const sec of SECTIONS) {
            const el = document.getElementById(sec.id);
            if (!el) continue;
            if (el.getBoundingClientRect().top <= probe) {
              bestId = sec.id;
            }
          }
        }
      }

      if (bestId !== lastSectionIdRef.current) {
        lastSectionIdRef.current = bestId;
        const found = SECTIONS.find((s) => s.id === bestId);
        if (found) {
          setSectionLabel(found.label);
          setFlickerNonce((n) => n + 1);
        }
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).id;
          ratios.set(id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        applyBestSection();
      },
      {
        rootMargin: '-18% 0px -32% 0px',
        threshold: [0, 0.1, 0.25, 0.45, 0.65, 0.85],
      },
    );

    for (const sec of SECTIONS) {
      const el = document.getElementById(sec.id);
      if (el) observer.observe(el);
    }

    const onScrollEdge = () => {
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40) {
        applyBestSection();
      } else if (window.scrollY <= 40 && lastSectionIdRef.current !== 'top') {
        lastSectionIdRef.current = 'top';
        setSectionLabel(SECTIONS[0].label);
        setFlickerNonce((n) => n + 1);
      }
    };
    window.addEventListener('scroll', onScrollEdge, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScrollEdge);
    };
  }, []);

  // 2. Autonomous randomized state-machine AI loop (60fps translate3d)
  useEffect(() => {
    if (hidden) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const vwInit = window.innerWidth;
    const vhInit = window.innerHeight;
    const metricsInit = getBotMetrics(vwInit);

    let x = vwInit - metricsInit.width - (metricsInit.isMobile ? 12 : 24);
    let y = vhInit - metricsInit.height - (metricsInit.isMobile ? 14 : 24);
    let startX = x;
    let startY = y;
    let targetX = x;
    let targetY = y;

    let state: BotBehavior = 'sit';
    let lastState: BotBehavior = 'sit';
    let stateStartTs = performance.now();
    let stateDurationMs = 2600;
    let walkPhase = 0;

    // Hop physics
    let hopCount = 1;
    let hopBaseX = x;
    let hopBaseY = y;
    let hopTargetX = x;
    let hopTargetY = y;
    let hopPeaks: number[] = [72];

    // Peek / spin
    let peekSpin = false;
    let toggleOn = false;
    let lastHoverReactTs = -10000;
    let flashExpr: string | null = null;
    let flashExprUntil = 0;

    const setExprSafe = (next: string) => {
      setExpression((prev) => (prev === next ? prev : next));
    };

    const flashScreenGreeting = (durationMs = 1450) => {
      setOverrideLabel('>_ HI!');
      setFlickerNonce((n) => n + 1);
      if (overrideTimerRef.current !== null) {
        window.clearTimeout(overrideTimerRef.current);
      }
      overrideTimerRef.current = window.setTimeout(() => {
        setOverrideLabel(null);
        setFlickerNonce((n) => n + 1);
      }, durationMs);
    };

    const enterState = (next: BotBehavior, now: number, customDest?: { x: number; y: number }) => {
      lastState = state;
      state = next;
      stateStartTs = now;
      toggleOn = next === 'walk' || next === 'hop' || next === 'react';

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      if (next === 'walk') {
        const dest = customDest ?? pickSafeDestination(vw, vh, 'any', x, y);
        startX = x;
        startY = y;
        targetX = dest.x;
        targetY = dest.y;
        const dist = Math.hypot(targetX - startX, targetY - startY);
        stateDurationMs = clamp(1200 + dist * 3.1, 1400, 3900);
        setExprSafe('>_>');
      } else if (next === 'sit') {
        stateDurationMs = 3000 + Math.random() * 4000; // 3–7s rest
        setExprSafe('-_-');
      } else if (next === 'hop') {
        hopCount = 1 + Math.floor(Math.random() * 3); // 1–3 erratic bounces
        hopBaseX = x;
        hopBaseY = y;
        const dest = customDest ?? pickSafeDestination(vw, vh, 'any', x, y);
        // Drift only part of the screen on bounces so each hop feels crisp
        const dx = dest.x - x;
        const dy = dest.y - y;
        const maxDrift = getBotMetrics(vw).isMobile ? 95 : 220;
        const dist = Math.hypot(dx, dy) || 1;
        const scale = dist > maxDrift ? maxDrift / dist : 1;
        hopTargetX = x + dx * scale;
        hopTargetY = y + dy * scale;
        hopPeaks = Array.from({ length: hopCount }, (_, idx) => {
          const base = 46 + Math.random() * 52;
          return base * Math.pow(0.84, idx);
        });
        stateDurationMs = hopCount * (420 + Math.random() * 90);
        setExprSafe('^o^');
      } else if (next === 'peek') {
        peekSpin = Math.random() < 0.38;
        stateDurationMs = peekSpin ? 1850 : 2500 + Math.random() * 1400;
        setExprSafe(peekSpin ? '@_@' : 'o_O');
      } else if (next === 'react') {
        hopCount = 1;
        hopBaseX = x;
        hopBaseY = y;
        const dest = customDest ?? pickSafeDestination(vw, vh, 'any', x, y);
        hopTargetX = dest.x;
        hopTargetY = dest.y;
        hopPeaks = [78 + Math.random() * 36];
        stateDurationMs = 560;
        peekSpin = Math.random() < 0.4;
        setExprSafe('!_!');
      }
    };

    const pickNextBehavior = (now: number) => {
      const pool: BotBehavior[] = ['walk', 'sit', 'hop', 'peek'];
      // Avoid repeating the exact same behavior back-to-back
      const filtered = pool.filter((b) => b !== lastState && b !== state);
      const candidates = filtered.length > 0 ? filtered : pool;
      const roll = Math.random();

      let next: BotBehavior;
      if (state === 'walk' && roll < 0.48) {
        next = 'sit';
      } else if (roll < 0.34 && candidates.includes('walk')) {
        next = 'walk';
      } else if (roll < 0.6 && candidates.includes('sit')) {
        next = 'sit';
      } else if (roll < 0.82 && candidates.includes('hop')) {
        next = 'hop';
      } else {
        next = candidates[Math.floor(Math.random() * candidates.length)];
      }

      enterState(next, now);
    };

    // React to hover / click immediately
    reactFnRef.current = (kind) => {
      const now = performance.now();
      if (kind === 'hover') {
        if (now - lastHoverReactTs < 1700) return;
        lastHoverReactTs = now;
        flashScreenGreeting(1250);
        if (prefersReducedMotion) return;

        if (Math.random() < 0.55) {
          // Playful startled mini-hop / wave peek
          enterState('peek', now);
          peekSpin = false;
          stateDurationMs = 1500;
          setExprSafe('>_<');
        } else {
          enterState('react', now);
        }
        return;
      }

      // Click: always flash HI and dart/spin unpredictably
      flashScreenGreeting(1550);
      flashExpr = '^_^';
      flashExprUntil = now + 1500;
      if (prefersReducedMotion) {
        setExprSafe('^_^');
        return;
      }
      enterState('react', now);
    };

    const onResize = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const m = getBotMetrics(vw);
      const maxX = Math.max(10, vw - m.width - 10);
      const maxY = Math.max(82, vh - m.height - 12);
      x = clamp(x, 10, maxX);
      y = clamp(y, 82, maxY);
      targetX = clamp(targetX, 10, maxX);
      targetY = clamp(targetY, 82, maxY);
      hopBaseX = clamp(hopBaseX, 10, maxX);
      hopBaseY = clamp(hopBaseY, 82, maxY);
      hopTargetX = clamp(hopTargetX, 10, maxX);
      hopTargetY = clamp(hopTargetY, 82, maxY);
    };

    window.addEventListener('resize', onResize, { passive: true });

    let frameId = 0;
    let disposed = false;
    let lastTs = performance.now();

    // Start calmly after mount, then roam after 3s
    stateStartTs = lastTs;
    stateDurationMs = 3000;

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(Math.max((now - lastTs) / 1000, 0.001), 0.05);
      lastTs = now;

      const elapsed = now - stateStartTs;
      const t = clamp(elapsed / stateDurationMs, 0, 1);

      let renderY = y;
      let rotDeg = 0;
      let scaleX = 1;
      let scaleY = 1;
      let liftRatio = 0;
      let antennaTilt = 0;
      let bodyDropY = 0;

      // Leg joint angles (degrees)
      let lHip = 0;
      let lKnee = 0;
      let rHip = 0;
      let rKnee = 0;

      if (prefersReducedMotion) {
        const m = getBotMetrics(window.innerWidth);
        x = window.innerWidth - m.width - (m.isMobile ? 12 : 24);
        y = window.innerHeight - m.height - (m.isMobile ? 14 : 24);
        renderY = y;
        lHip = 26;
        lKnee = -52;
        rHip = -26;
        rKnee = 52;
        bodyDropY = 7;
      } else if (state === 'walk') {
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const prevX = x;
        x = startX + (targetX - startX) * ease;
        y = startY + (targetY - startY) * ease;
        const dirX = targetX >= startX ? 1 : -1;
        const speed = Math.abs(x - prevX) / dt;
        walkPhase += dt * clamp(7 + speed * 0.03, 7.5, 16);

        const stride = Math.sin(walkPhase);
        const oppStride = Math.sin(walkPhase + Math.PI);
        lHip = stride * 28;
        lKnee = Math.max(0, -Math.cos(walkPhase)) * -32;
        rHip = oppStride * 28;
        rKnee = Math.max(0, -Math.cos(walkPhase + Math.PI)) * 32;

        // Subtle mechanical gait bob & forward tilt
        renderY = y - Math.abs(Math.sin(walkPhase)) * 4.5;
        rotDeg = dirX * (4.5 + Math.sin(walkPhase * 2) * 1.8);
        antennaTilt = -dirX * (8 + Math.sin(walkPhase * 2) * 5);
        setExprSafe(dirX > 0 ? '>_>' : '<_<');

        if (t >= 1) {
          // Wait 3–7s after landing (usually sit or peek)
          const postWalk = Math.random() < 0.65 ? 'sit' : 'peek';
          enterState(postWalk, now);
        }
      } else if (state === 'sit') {
        // Fold legs neatly underneath chassis & breathe softly
        const foldEase = Math.min(1, elapsed / 320);
        const breathe = Math.sin(now * 0.0028) * 1.8;
        bodyDropY = foldEase * 8 + breathe;
        lHip = foldEase * 48;
        lKnee = foldEase * -92;
        rHip = foldEase * -48;
        rKnee = foldEase * 92;
        antennaTilt = Math.sin(now * 0.002) * 3.5;

        if (flashExpr && now < flashExprUntil) {
          setExprSafe(flashExpr);
        } else {
          setExprSafe(Math.sin(now * 0.0014) > 0.72 ? '·_·' : '-_-');
        }

        if (t >= 1) {
          pickNextBehavior(now);
        }
      } else if (state === 'hop' || state === 'react') {
        const seg = 1 / hopCount;
        const bounceIdx = Math.min(hopCount - 1, Math.floor(t / seg));
        const localT = clamp((t - bounceIdx * seg) / seg, 0, 1);

        // Lateral interpolation smoothly distributed across bounces
        x = hopBaseX + (hopTargetX - hopBaseX) * t;
        y = hopBaseY + (hopTargetY - hopBaseY) * t;

        const peak = hopPeaks[bounceIdx] ?? 68;
        const arc = Math.sin(localT * Math.PI);
        renderY = y - arc * peak;
        liftRatio = arc;

        // Crisp squash-and-stretch physics
        if (localT < 0.14) {
          const p = localT / 0.14;
          scaleX = 1 + (1 - p) * 0.18 - p * 0.12;
          scaleY = 1 - (1 - p) * 0.16 + p * 0.15;
        } else if (localT > 0.84) {
          const p = (localT - 0.84) / 0.16;
          scaleX = 1 + Math.sin(p * Math.PI) * 0.2;
          scaleY = 1 - Math.sin(p * Math.PI) * 0.18;
        } else {
          scaleX = 1 - (1 - arc) * 0.1;
          scaleY = 1 + (1 - arc) * 0.12;
        }

        // Legs tuck in mid-air and extend on landing
        lHip = -18 * arc;
        rHip = 18 * arc;
        lKnee = -42 * arc;
        rKnee = 42 * arc;

        const dir = hopTargetX >= hopBaseX ? 1 : -1;
        rotDeg =
          state === 'react' && peekSpin
            ? t * 360 * dir
            : Math.sin(localT * Math.PI * 2) * 9 * dir;
        antennaTilt = -dir * 12 * arc;

        if (t >= 1) {
          // Wait 3–7s after bouncing
          enterState('sit', now);
        }
      } else if (state === 'peek') {
        if (peekSpin) {
          const spinT = clamp(t / 0.42, 0, 1);
          const easedSpin = spinT < 0.5 ? 2 * spinT * spinT : 1 - Math.pow(-2 * spinT + 2, 2) / 2;
          rotDeg = easedSpin * 360;
          antennaTilt = Math.sin(spinT * Math.PI * 4) * 10;
          if (t >= 0.48 && t < 0.52) {
            setExprSafe('o_o');
          }
        } else {
          // Look left, pause, look right, inspecting the page
          const lookWave = Math.sin(t * Math.PI * 2.5);
          rotDeg = lookWave * 11;
          antennaTilt = lookWave * 9;
          if (flashExpr && now < flashExprUntil) {
            setExprSafe(flashExpr);
          } else {
            setExprSafe(lookWave > 0.25 ? 'o_O' : lookWave < -0.25 ? 'O_o' : '·_·');
          }
        }

        lHip = 12;
        rHip = -12;
        lKnee = -14;
        rKnee = 14;
        bodyDropY = 1.5;

        if (t >= 1) {
          // Dart quickly to a new spot after inspecting
          enterState('walk', now);
        }
      }

      if (actorRef.current) {
        actorRef.current.style.transform = `translate3d(${x.toFixed(1)}px, ${renderY.toFixed(1)}px, 0)`;
      }

      if (chassisRef.current) {
        chassisRef.current.setAttribute(
          'transform',
          `translate(54 ${(47 + bodyDropY).toFixed(2)}) rotate(${rotDeg.toFixed(1)}) scale(${scaleX.toFixed(3)} ${scaleY.toFixed(3)}) translate(-54 -47)`,
        );
      }

      if (antennaRef.current) {
        antennaRef.current.setAttribute(
          'transform',
          `rotate(${antennaTilt.toFixed(1)} 38 24)`,
        );
      }

      if (toggleLeverRef.current) {
        toggleLeverRef.current.setAttribute('x2', toggleOn ? '74' : '66');
      }

      if (leftHipRef.current) {
        leftHipRef.current.setAttribute('transform', `rotate(${lHip.toFixed(1)} 39 69)`);
      }
      if (leftKneeRef.current) {
        leftKneeRef.current.setAttribute('transform', `rotate(${lKnee.toFixed(1)} 39 83)`);
      }
      if (rightHipRef.current) {
        rightHipRef.current.setAttribute('transform', `rotate(${rHip.toFixed(1)} 69 69)`);
      }
      if (rightKneeRef.current) {
        rightKneeRef.current.setAttribute('transform', `rotate(${rKnee.toFixed(1)} 69 83)`);
      }

      if (shadowRef.current) {
        const s = clamp(1 - liftRatio * 0.48, 0.36, 1.05);
        shadowRef.current.style.transform = `translateX(-50%) scaleX(${s.toFixed(2)})`;
        shadowRef.current.style.opacity = String(clamp(0.62 - liftRatio * 0.4, 0.14, 0.62));
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      if (overrideTimerRef.current !== null) {
        window.clearTimeout(overrideTimerRef.current);
      }
    };
  }, [hidden]);

  if (hidden) {
    return (
      <div className="fixed inset-0 z-40 pointer-events-none">
        <style>{BOT_STYLES}</style>
        <button
          type="button"
          onClick={() => setHidden(false)}
          aria-label="Show terminal bot"
          className="pointer-events-auto fixed bottom-4 right-4 px-2.5 py-1 bg-[#0A0A0A]/90 border border-[rgba(216,220,226,0.34)] text-[10.5px] font-meta-mono text-[#D8DCE2] hover:bg-[#E5E7EB] hover:text-[#050505] transition-colors"
        >
          &gt;_ BOT
        </button>
      </div>
    );
  }

  const displayText = overrideLabel ?? sectionLabel;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none overflow-hidden select-none">
      <style>{BOT_STYLES}</style>

      <div
        ref={actorRef}
        className="group absolute top-0 left-0 w-[84px] h-[81px] md:w-[108px] md:h-[104px] will-change-transform"
      >
        {/* Subtle hover-only hide toggle for testing */}
        <button
          type="button"
          onClick={() => setHidden(true)}
          aria-label="Hide terminal bot"
          title="Hide bot"
          className="pointer-events-auto absolute -top-1 -right-1 z-20 w-4 h-4 bg-[#0A0A0A] border border-[rgba(216,220,226,0.4)] text-[#D8DCE2] text-[10px] leading-none flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 hover:bg-[#E5E7EB] hover:text-[#050505] transition-opacity"
        >
          ×
        </button>

        {/* Ground contact shadow */}
        <div
          ref={shadowRef}
          className="absolute bottom-1 left-1/2 w-[56%] h-[5px] rounded-full bg-black/75 blur-[2px]"
          style={{ transform: 'translateX(-50%)' }}
        />

        {/* Interactive bot button — pointer-events-auto ONLY on the bot */}
        <button
          type="button"
          onMouseEnter={() => reactFnRef.current?.('hover')}
          onClick={() => reactFnRef.current?.('click')}
          aria-label={`Mini terminal bot displaying ${displayText}. Click to interact.`}
          title="Mini Terminal Bot — click to interact"
          className="pointer-events-auto relative block w-full h-full bg-transparent border-0 p-0 focus-visible:outline-1 focus-visible:outline-[#E5E7EB]"
        >
          <svg
            viewBox="0 0 108 104"
            className="w-full h-full overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="mtb-silver-bezel" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#E5E7EB" />
                <stop offset="32%" stopColor="#9CA3AF" />
                <stop offset="68%" stopColor="#D8DCE2" />
                <stop offset="100%" stopColor="#6B7280" />
              </linearGradient>
              <linearGradient id="mtb-obsidian-body" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1B1C20" />
                <stop offset="50%" stopColor="#101012" />
                <stop offset="100%" stopColor="#08080A" />
              </linearGradient>
              <linearGradient id="mtb-crt-glass" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#0F1013" />
                <stop offset="55%" stopColor="#060607" />
                <stop offset="100%" stopColor="#030304" />
              </linearGradient>
              <linearGradient id="mtb-leg-metal" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#6B7280" />
                <stop offset="50%" stopColor="#E5E7EB" />
                <stop offset="100%" stopColor="#78808C" />
              </linearGradient>
              <linearGradient id="mtb-sweep-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#E5E7EB" stopOpacity="0" />
                <stop offset="50%" stopColor="#E5E7EB" stopOpacity="0.26" />
                <stop offset="100%" stopColor="#E5E7EB" stopOpacity="0" />
              </linearGradient>
              <clipPath id="mtb-screen-clip">
                <rect x="20" y="30" width="68" height="31" rx="2.5" />
              </clipPath>
            </defs>

            <g ref={chassisRef}>
              {/* Articulated Left Mechanical Leg */}
              <g ref={leftHipRef}>
                <circle cx="39" cy="69" r="3.4" fill="#141414" stroke="#D8DCE2" strokeWidth="1" />
                <rect
                  x="36.8"
                  y="69"
                  width="4.4"
                  height="14"
                  rx="1"
                  fill="url(#mtb-leg-metal)"
                  stroke="#0A0A0A"
                  strokeWidth="0.7"
                />
                <g ref={leftKneeRef}>
                  <circle cx="39" cy="83" r="2.6" fill="#0A0A0A" stroke="#9CA3AF" strokeWidth="1" />
                  <rect
                    x="37.2"
                    y="83"
                    width="3.6"
                    height="12"
                    rx="1"
                    fill="url(#mtb-leg-metal)"
                    stroke="#0A0A0A"
                    strokeWidth="0.6"
                  />
                  <path
                    d="M 31.5 95 H 44.5 V 97.5 Q 44.5 99 43 99 H 33 Q 31.5 99 31.5 97.5 Z"
                    fill="#141414"
                    stroke="#D8DCE2"
                    strokeWidth="0.9"
                  />
                  <line x1="33.5" y1="96.2" x2="42.5" y2="96.2" stroke="#E5E7EB" strokeWidth="0.6" opacity="0.55" />
                </g>
              </g>

              {/* Articulated Right Mechanical Leg */}
              <g ref={rightHipRef}>
                <circle cx="69" cy="69" r="3.4" fill="#141414" stroke="#D8DCE2" strokeWidth="1" />
                <rect
                  x="66.8"
                  y="69"
                  width="4.4"
                  height="14"
                  rx="1"
                  fill="url(#mtb-leg-metal)"
                  stroke="#0A0A0A"
                  strokeWidth="0.7"
                />
                <g ref={rightKneeRef}>
                  <circle cx="69" cy="83" r="2.6" fill="#0A0A0A" stroke="#9CA3AF" strokeWidth="1" />
                  <rect
                    x="67.2"
                    y="83"
                    width="3.6"
                    height="12"
                    rx="1"
                    fill="url(#mtb-leg-metal)"
                    stroke="#0A0A0A"
                    strokeWidth="0.6"
                  />
                  <path
                    d="M 63.5 95 H 76.5 V 97.5 Q 76.5 99 75 99 H 65 Q 63.5 99 63.5 97.5 Z"
                    fill="#141414"
                    stroke="#D8DCE2"
                    strokeWidth="0.9"
                  />
                  <line x1="65.5" y1="96.2" x2="74.5" y2="96.2" stroke="#E5E7EB" strokeWidth="0.6" opacity="0.55" />
                </g>
              </g>

              {/* Antenna on top left */}
              <g ref={antennaRef}>
                <rect x="35" y="20" width="6" height="4" rx="0.8" fill="#9CA3AF" stroke="#0A0A0A" strokeWidth="0.7" />
                <line x1="38" y1="20" x2="38" y2="8" stroke="#D8DCE2" strokeWidth="1.5" strokeLinecap="round" />
                <circle
                  cx="38"
                  cy="7"
                  r="2.6"
                  fill="#E5E7EB"
                  stroke="#0A0A0A"
                  strokeWidth="0.8"
                  className="mtb-antenna-tip"
                />
              </g>

              {/* Mechanical Toggle Switch on top right */}
              <g>
                <rect x="63" y="20.5" width="14" height="3.5" rx="0.6" fill="#141414" stroke="#9CA3AF" strokeWidth="0.8" />
                <line
                  ref={toggleLeverRef}
                  x1="70"
                  y1="21"
                  x2="66"
                  y2="14.5"
                  stroke="#D8DCE2"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                <circle cx="70" cy="21" r="1.4" fill="#E5E7EB" />
              </g>

              {/* Side servo hinge lugs */}
              <rect x="9.5" y="40" width="3.5" height="13" rx="1" fill="url(#mtb-silver-bezel)" stroke="#0A0A0A" strokeWidth="0.7" />
              <rect x="95" y="40" width="3.5" height="13" rx="1" fill="url(#mtb-silver-bezel)" stroke="#0A0A0A" strokeWidth="0.7" />

              {/* Outer brushed-silver CRT bezel casing */}
              <rect
                x="13"
                y="23"
                width="82"
                height="46"
                rx="4.5"
                fill="url(#mtb-obsidian-body)"
                stroke="url(#mtb-silver-bezel)"
                strokeWidth="1.4"
              />

              {/* Crisp 1px top silver highlight line */}
              <line x1="17" y1="24.3" x2="91" y2="24.3" stroke="#F3F4F6" strokeWidth="0.8" opacity="0.65" />

              {/* Corner hex screw rivets */}
              <circle cx="17" cy="27" r="1" fill="#9CA3AF" />
              <circle cx="91" cy="27" r="1" fill="#9CA3AF" />
              <circle cx="17" cy="65" r="1" fill="#9CA3AF" />
              <circle cx="91" cy="65" r="1" fill="#9CA3AF" />

              {/* Lower chassis vent louvres & tiny power LED */}
              <line x1="27" y1="65" x2="45" y2="65" stroke="#78808C" strokeWidth="0.9" strokeDasharray="2 2" />
              <line x1="63" y1="65" x2="81" y2="65" stroke="#78808C" strokeWidth="0.9" strokeDasharray="2 2" />
              <rect x="51" y="64.2" width="6" height="1.5" rx="0.5" fill="#E5E7EB" className="mtb-antenna-tip" />

              {/* Recessed metallic inner screen bezel */}
              <rect
                x="18.5"
                y="28.5"
                width="71"
                height="34"
                rx="3"
                fill="#0A0A0A"
                stroke="#9CA3AF"
                strokeWidth="0.9"
              />

              {/* Dark glass CRT screen (pure crisp vector SVG — zero foreignObject Safari bugs) */}
              <g clipPath="url(#mtb-screen-clip)">
                <rect x="20" y="30" width="68" height="31" rx="2.5" fill="url(#mtb-crt-glass)" />

                <g key={flickerNonce} className={flickerNonce > 0 ? 'mtb-flicker' : ''}>
                  <text
                    x="54"
                    y="43.5"
                    textAnchor="middle"
                    fill="#E5E7EB"
                    fontSize="8.2"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                    letterSpacing="0.35"
                  >
                    {displayText}
                    <tspan className="mtb-cursor" fill="#D8DCE2">
                      _
                    </tspan>
                  </text>
                  <text
                    x="54"
                    y="54.2"
                    textAnchor="middle"
                    fill="#9CA3AF"
                    fontSize="6.8"
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
                    letterSpacing="0.8"
                  >
                    {expression}
                  </text>

                  {/* Scanline sweep bar on section switch */}
                  {flickerNonce > 0 && (
                    <rect
                      x="20"
                      y="30"
                      width="68"
                      height="9"
                      fill="url(#mtb-sweep-grad)"
                      className="mtb-scan-sweep"
                    />
                  )}
                </g>

                {/* Crisp horizontal CRT scanlines */}
                <g stroke="#E5E7EB" strokeOpacity="0.06" strokeWidth="0.6">
                  <line x1="20" y1="33" x2="88" y2="33" />
                  <line x1="20" y1="36" x2="88" y2="36" />
                  <line x1="20" y1="39" x2="88" y2="39" />
                  <line x1="20" y1="42" x2="88" y2="42" />
                  <line x1="20" y1="45" x2="88" y2="45" />
                  <line x1="20" y1="48" x2="88" y2="48" />
                  <line x1="20" y1="51" x2="88" y2="51" />
                  <line x1="20" y1="54" x2="88" y2="54" />
                  <line x1="20" y1="57" x2="88" y2="57" />
                </g>

                {/* Subtle diagonal glass reflection sheen */}
                <polygon points="20,30 48,30 20,54" fill="#FFFFFF" opacity="0.045" />
              </g>
            </g>
          </svg>
        </button>
      </div>
    </div>
  );
}
