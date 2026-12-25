import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { STACK_MATRIX } from '../data/portfolio';
import {
  createBrushedMetalBump,
  createSkillCubeMaterials,
} from '../three/skillCubeTextures';
import { detectSoftwareGl, scheduleAfterDraw } from '../three/webglUtils';
import { clamp, expDamp } from '../utils/sculpturePhysics';

interface CubeCellState {
  id: string;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  cube: THREE.Mesh;
  edgeMat: THREE.LineBasicMaterial;
  faceMats: THREE.MeshPhysicalMaterial[];
  rotX: number;
  rotY: number;
  velX: number;
  velY: number;
  isDragging: boolean;
  activePointerId: number | null;
  isHovered: boolean;
  baseSpinY: number;
  baseSpinX: number;
  lastX: number;
  lastY: number;
}

/**
 * Interactive 3D Skills Showcase:
 * Uses a SINGLE shared WebGLRenderer with scissor/viewport partitioning across all 6 category cards.
 * Eliminates browser WebGL context exhaustion while letting users drag/spin each cube independently.
 */
export function SkillsShowcase3D() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const cellsRef = useRef<CubeCellState[]>([]);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const host = canvasHostRef.current;
    if (!section || !host) return;

    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.16;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.setScissorTest(true);

    const updateCanvasSize = () => {
      const rect = section.getBoundingClientRect();
      renderer.setSize(Math.max(rect.width, 1), Math.max(rect.height, 1), false);
      renderer.domElement.style.width = `${rect.width}px`;
      renderer.domElement.style.height = `${rect.height}px`;
    };
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    host.appendChild(renderer.domElement);
    updateCanvasSize();

    // Shared procedural environment map & brushed metal bump
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    roomEnv.dispose();
    pmrem.dispose();

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const sharedBump = createBrushedMetalBump(maxAniso);
    const boxGeo = new THREE.BoxGeometry(1.58, 1.58, 1.58);
    const edgeGeo = new THREE.EdgesGeometry(boxGeo, 15);

    const disposablesMat: THREE.Material[] = [];
    const disposablesTex: THREE.Texture[] = [sharedBump];

    const cells: CubeCellState[] = STACK_MATRIX.map((cat, idx) => {
      const scene = new THREE.Scene();
      scene.environment = envTarget.texture;

      const hemi = new THREE.HemisphereLight(0xf3f4f6, 0x101114, 1.0);
      const key = new THREE.DirectionalLight(0xffffff, 2.2);
      key.position.set(3.5, 4.2, 4.6);
      const rim = new THREE.DirectionalLight(0xd1d5db, 1.15);
      rim.position.set(-3.2, -1.8, 3.0);
      scene.add(hemi, key, rim);

      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 30);
      camera.position.set(0, 0.15, 4.4);
      camera.lookAt(0, 0, 0);

      const { materials, textures } = createSkillCubeMaterials(
        cat.faces,
        cat.category,
        sharedBump,
        maxAniso,
        idx + 10,
      );
      disposablesMat.push(...materials);
      disposablesTex.push(...textures);

      const cube = new THREE.Mesh(boxGeo, materials);
      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xe5e7eb,
        transparent: true,
        opacity: 0.34,
      });
      disposablesMat.push(edgeMat);

      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.scale.setScalar(1.028);
      cube.add(edges);
      scene.add(cube);

      return {
        id: cat.id,
        scene,
        camera,
        cube,
        edgeMat,
        faceMats: materials,
        rotX: 0.24 + (idx % 2) * 0.14,
        rotY: -0.45 + idx * 0.58,
        velX: 0,
        velY: 0,
        isDragging: false,
        activePointerId: null,
        isHovered: false,
        baseSpinY: idx % 2 === 0 ? 0.26 : -0.24,
        baseSpinX: idx % 3 === 0 ? 0.08 : -0.06,
        lastX: 0,
        lastY: 0,
      };
    });

    cellsRef.current = cells;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setWebglError(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver(() => updateCanvasSize());
    resizeObserver.observe(section);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTs = performance.now();

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = clamp((now - lastTs) / 1000, 0.001, 0.06);
      lastTs = now;

      const hostRect = section.getBoundingClientRect();
      const hostVisible =
        hostRect.bottom > -120 && hostRect.top < window.innerHeight + 120;

      if (hostVisible && !contextLost) {
        const wCanvas = hostRect.width;
        const hCanvas = hostRect.height;

        for (let i = 0; i < cells.length; i++) {
          const cell = cells[i];
          const slot = slotRefs.current[i];
          if (!slot) continue;

          if (!cell.isDragging) {
            const spinMult = prefersReducedMotion ? 0 : cell.isHovered ? 2.1 : 1.0;
            cell.rotY += (cell.velY + cell.baseSpinY * spinMult) * dt;
            cell.rotX += (cell.velX + cell.baseSpinX * spinMult) * dt;
            const damp = Math.exp(-4.5 * dt);
            cell.velX *= damp;
            cell.velY *= damp;
          }

          cell.cube.rotation.set(cell.rotX, cell.rotY, 0);

          const edgeTarget = cell.isHovered || cell.isDragging ? 0.96 : 0.34;
          cell.edgeMat.opacity = expDamp(cell.edgeMat.opacity, edgeTarget, 8.0, dt);

          const emissiveTarget = cell.isHovered || cell.isDragging ? 0.16 : 0;
          for (let f = 0; f < cell.faceMats.length; f++) {
            cell.faceMats[f].emissive.setHex(0xe5e7eb);
            cell.faceMats[f].emissiveIntensity = expDamp(
              cell.faceMats[f].emissiveIntensity,
              emissiveTarget,
              8.0,
              dt,
            );
          }

          const sr = slot.getBoundingClientRect();
          const left = sr.left - hostRect.left;
          const bottom = hCanvas - (sr.bottom - hostRect.top);
          const sw = sr.width;
          const sh = sr.height;

          if (sw <= 1 || sh <= 1 || left + sw < 0 || left > wCanvas) continue;

          cell.camera.aspect = sw / sh;
          cell.camera.updateProjectionMatrix();

          renderer.setViewport(left, bottom, sw, sh);
          renderer.setScissor(left, bottom, sw, sh);
          renderer.render(cell.scene, cell.camera);
        }
      }

      if (isSoftwareGl) {
        scheduleAfterDraw(
          renderer.getContext(),
          () => disposed,
          (id) => {
            timerId = id;
          },
          tick,
          100,
        );
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      cellsRef.current = [];
      boxGeo.dispose();
      edgeGeo.dispose();
      disposablesMat.forEach((m) => m.dispose());
      disposablesTex.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handlePointerDown = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const cell = cellsRef.current[index];
    if (!cell) return;
    cell.isDragging = true;
    cell.activePointerId = e.pointerId;
    cell.lastX = e.clientX;
    cell.lastY = e.clientY;
    cell.velX = 0;
    cell.velY = 0;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore
    }
  };

  const handlePointerMove = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    const cell = cellsRef.current[index];
    if (!cell || !cell.isDragging || cell.activePointerId !== e.pointerId) return;
    const dx = e.clientX - cell.lastX;
    const dy = e.clientY - cell.lastY;
    cell.lastX = e.clientX;
    cell.lastY = e.clientY;
    cell.rotY += dx * 0.012;
    cell.rotX += dy * 0.012;
    cell.velY = dx * 0.45;
    cell.velX = dy * 0.45;
  };

  const handlePointerUp = (index: number, e?: React.PointerEvent<HTMLDivElement>) => {
    const cell = cellsRef.current[index];
    if (!cell) return;
    if (e && cell.activePointerId !== null && cell.activePointerId !== e.pointerId) return;
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore
      }
    }
    cell.isDragging = false;
    cell.activePointerId = null;
  };

  const handleHover = (index: number, hovered: boolean) => {
    const cell = cellsRef.current[index];
    if (cell) cell.isHovered = hovered;
  };

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="relative border-b border-[var(--rule)]"
      data-testid="skills-3d-section"
    >
      {/* Shared WebGL canvas overlay rendering all 6 cubes into their card viewports */}
      <div
        ref={canvasHostRef}
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-12 py-24 lg:py-32">
        <div className="pb-10 border-b border-[var(--rule)]">
          <h2 className="text-[clamp(2.2rem,4vw,3.35rem)] font-normal leading-[1.05] tracking-[-0.015em] text-[#E5E7EB]">
            Technical Skills
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 border-l border-[var(--rule)]">
          {STACK_MATRIX.map((group, idx) => (
            <div
              key={group.id}
              onMouseEnter={() => handleHover(idx, true)}
              onMouseLeave={() => handleHover(idx, false)}
              className="border-r border-b border-[var(--rule)] bg-[#050505]/78 flex flex-col"
            >
              {/* Card Header */}
              <div className="px-6 pt-6 flex items-baseline justify-between gap-3">
                <h3 className="text-lg font-normal text-[#E5E7EB]">
                  {group.category}
                </h3>
                <span className="text-[11px] font-meta-mono text-[#78808C]">
                  0{idx + 1}
                </span>
              </div>

              {/* Interactive 3D Cube Viewport Slot */}
              <div
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                data-testid={`skill-cube-${group.id}`}
                onPointerDown={(e) => handlePointerDown(idx, e)}
                onPointerMove={(e) => handlePointerMove(idx, e)}
                onPointerUp={(e) => handlePointerUp(idx, e)}
                onPointerCancel={(e) => handlePointerUp(idx, e)}
                className="relative w-full h-[215px] cursor-grab active:cursor-grabbing select-none"
                style={{ touchAction: 'none' }}
                aria-label={`${group.category} 3D cube`}
              >
                {webglError && (
                  <div className="w-full h-full flex items-center justify-center border-y border-[var(--rule)] my-3">
                    <span className="text-xs text-[#9CA3AF]">{group.category}</span>
                  </div>
                )}
              </div>

              {/* Clean Scannable Text List Underneath */}
              <div className="px-6 pb-6 pt-4 border-t border-[var(--rule)] flex-1">
                <p className="text-[14px] leading-[1.7] text-[#D8DCE2]">
                  {group.items.join('  ·  ')}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
