import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { HERO_SKILL_BLOCKS, type HeroSkillBlock } from '../data/portfolio';
import {
  createBrushedMetalBump,
  createSkillCubeMaterials,
} from '../three/skillCubeTextures';
import { detectSoftwareGl, scheduleAfterDraw } from '../three/webglUtils';
import {
  clamp,
  expDamp,
  isClickGesture,
  stepRotationInertia,
} from '../utils/sculpturePhysics';

const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();

interface BlockRig {
  data: HeroSkillBlock;
  pivot: THREE.Group;
  cubeMesh: THREE.Mesh;
  edgeLines: THREE.LineSegments;
  edgeMat: THREE.LineBasicMaterial;
  faceMats: THREE.MeshPhysicalMaterial[];
  spinAxis: THREE.Vector3;
  baseSpinSpeed: number;
  currentSpinSpeed: number;
  targetPos: THREE.Vector3;
  currentScale: number;
}

export function HeroSkillBlocks() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [selectedId, setSelectedId] = useState<string>(HERO_SKILL_BLOCKS[0].id);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);

  const selectedIdRef = useRef<string>(selectedId);
  const hoveredIdRef = useRef<string | null>(hoveredId);

  useEffect(() => {
    selectedIdRef.current = selectedId;
  }, [selectedId]);

  useEffect(() => {
    hoveredIdRef.current = hoveredId;
  }, [hoveredId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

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
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.setAttribute('aria-hidden', 'true');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const aspect = width / height;
    const camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 60);
    const computeCamZ = (a: number) => (a < 1.05 ? clamp(7.2 / Math.max(a, 0.72), 6.7, 9.4) : 6.7);
    camera.position.set(0, 0.18, computeCamZ(aspect));
    camera.lookAt(0, 0, 0);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Cool silver studio lighting rig
    const hemi = new THREE.HemisphereLight(0xf3f4f6, 0x111214, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
    keyLight.position.set(4.5, 5.2, 5.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xcbd5e1, 1.15);
    fillLight.position.set(-4.5, 1.2, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe5e7eb, 1.35);
    rimLight.position.set(0, 3.2, -5.0);
    scene.add(rimLight);

    const clusterGroup = new THREE.Group();
    scene.add(clusterGroup);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const sharedBump = createBrushedMetalBump(maxAniso);
    const disposablesGeo: THREE.BufferGeometry[] = [];
    const disposablesMat: THREE.Material[] = [];
    const disposablesTex: THREE.Texture[] = [sharedBump];

    const boxGeo = new THREE.BoxGeometry(1.16, 1.16, 1.16);
    const edgeGeo = new THREE.EdgesGeometry(boxGeo, 15);
    disposablesGeo.push(boxGeo, edgeGeo);

    const positions = [
      new THREE.Vector3(0, 0.92, 0.22),
      new THREE.Vector3(-1.12, -0.68, 0.18),
      new THREE.Vector3(1.12, -0.66, -0.18),
    ];
    const spinAxes = [
      new THREE.Vector3(0.28, 1.0, 0.12).normalize(),
      new THREE.Vector3(-0.22, 0.94, 0.24).normalize(),
      new THREE.Vector3(0.18, 0.92, -0.32).normalize(),
    ];
    const initialRots = [
      new THREE.Euler(0.32, -0.42, 0.04),
      new THREE.Euler(0.24, 0.62, -0.05),
      new THREE.Euler(-0.18, -0.88, 0.06),
    ];

    const clickableMeshes: THREE.Object3D[] = [];
    const blockRigs: BlockRig[] = HERO_SKILL_BLOCKS.map((block, i) => {
      const { materials, textures } = createSkillCubeMaterials(
        block.faces,
        block.title,
        sharedBump,
        maxAniso,
        i + 1,
      );
      disposablesMat.push(...materials);
      disposablesTex.push(...textures);

      const pivot = new THREE.Group();
      pivot.position.copy(positions[i]);

      const cubeMesh = new THREE.Mesh(boxGeo, materials);
      cubeMesh.rotation.copy(initialRots[i]);
      cubeMesh.userData.blockId = block.id;
      pivot.add(cubeMesh);
      clickableMeshes.push(cubeMesh);

      const edgeMat = new THREE.LineBasicMaterial({
        color: 0xe5e7eb,
        transparent: true,
        opacity: 0.42,
      });
      disposablesMat.push(edgeMat);

      const edgeLines = new THREE.LineSegments(edgeGeo, edgeMat);
      edgeLines.scale.setScalar(1.03);
      cubeMesh.add(edgeLines);

      clusterGroup.add(pivot);

      return {
        data: block,
        pivot,
        cubeMesh,
        edgeLines,
        edgeMat,
        faceMats: materials,
        spinAxis: spinAxes[i],
        baseSpinSpeed: i === 1 ? -0.32 : 0.34,
        currentSpinSpeed: i === 1 ? -0.32 : 0.34,
        targetPos: positions[i].clone(),
        currentScale: 1,
      };
    });

    // Delicate silver connecting struts between the 3 skill blocks
    const linkPositions = new Float32Array(6 * 3);
    const linkGeo = new THREE.BufferGeometry();
    linkGeo.setAttribute('position', new THREE.BufferAttribute(linkPositions, 3));
    const linkMat = new THREE.LineBasicMaterial({
      color: 0xd8dce2,
      transparent: true,
      opacity: 0.28,
    });
    disposablesGeo.push(linkGeo);
    disposablesMat.push(linkMat);
    const linkLines = new THREE.LineSegments(linkGeo, linkMat);
    clusterGroup.add(linkLines);

    // Subtle single silver orbital reference ring
    const ringGeo = new THREE.TorusGeometry(2.05, 0.009, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd8dce2,
      transparent: true,
      opacity: 0.22,
    });
    disposablesGeo.push(ringGeo);
    disposablesMat.push(ringMat);
    const orbitRing = new THREE.Mesh(ringGeo, ringMat);
    orbitRing.rotation.x = Math.PI * 0.44;
    orbitRing.rotation.y = Math.PI * 0.14;
    clusterGroup.add(orbitRing);

    // Interaction & raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-10, -10);
    const rotState = { rotX: 0.08, rotY: -0.28, velX: 0, velY: 0 };
    let isDragging = false;
    let activePointerId: number | null = null;
    let lastClientX = 0;
    let lastClientY = 0;
    let startClientX = 0;
    let startClientY = 0;
    let startTimeMs = 0;
    let lastRaycastMs = 0;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateNdc = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const pickBlock = (): string | null => {
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length === 0) return null;
      return (hits[0].object.userData.blockId as string) || null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      updateNdc(e);
      isDragging = true;
      activePointerId = e.pointerId;
      lastClientX = e.clientX;
      lastClientY = e.clientY;
      startClientX = e.clientX;
      startClientY = e.clientY;
      startTimeMs = performance.now();
      rotState.velX = 0;
      rotState.velY = 0;
      try {
        renderer.domElement.setPointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updateNdc(e);
      if (isDragging && activePointerId === e.pointerId) {
        const dx = e.clientX - lastClientX;
        const dy = e.clientY - lastClientY;
        lastClientX = e.clientX;
        lastClientY = e.clientY;

        const sens = 0.0085;
        rotState.rotY += dx * sens;
        rotState.rotX = clamp(rotState.rotX + dy * sens, -1.1, 1.1);
        rotState.velY = dx * 0.4;
        rotState.velX = dy * 0.32;
        return;
      }

      const now = performance.now();
      if (now - lastRaycastMs < 40) return;
      lastRaycastMs = now;
      const hitId = pickBlock();
      if (hitId !== hoveredIdRef.current) {
        hoveredIdRef.current = hitId;
        setHoveredId(hitId);
        renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      }
    };

    const releaseCapture = (pointerId: number) => {
      try {
        if (renderer.domElement.hasPointerCapture(pointerId)) {
          renderer.domElement.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging || activePointerId !== e.pointerId) return;
      isDragging = false;
      activePointerId = null;
      releaseCapture(e.pointerId);
      const travel = Math.hypot(e.clientX - startClientX, e.clientY - startClientY);
      const elapsed = performance.now() - startTimeMs;
      if (isClickGesture(travel, elapsed, 9, 440)) {
        updateNdc(e);
        const hitId = pickBlock();
        if (hitId) {
          selectedIdRef.current = hitId;
          setSelectedId(hitId);
        }
      }
    };

    const onPointerCancel = (e: PointerEvent) => {
      if (!isDragging || activePointerId !== e.pointerId) return;
      isDragging = false;
      activePointerId = null;
      releaseCapture(e.pointerId);
    };

    const onPointerLeave = () => {
      if (!isDragging && hoveredIdRef.current !== null) {
        hoveredIdRef.current = null;
        setHoveredId(null);
      }
      renderer.domElement.style.cursor = 'grab';
    };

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

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointercancel', onPointerCancel);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(entry.contentRect.width, 200);
        const h = Math.max(entry.contentRect.height, 200);
        const nextAspect = w / h;
        camera.aspect = nextAspect;
        camera.position.z = computeCamZ(nextAspect);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = clamp((now - lastTs) / 1000, 0.001, 0.06);
      lastTs = now;
      elapsed += dt;

      const isAnyHovered = hoveredIdRef.current !== null;
      const drift = prefersReducedMotion ? 0 : isAnyHovered ? 0.02 : 0.14;
      const nextRot = stepRotationInertia(rotState, dt, isDragging, drift);
      rotState.rotX = nextRot.rotX;
      rotState.rotY = nextRot.rotY;
      rotState.velX = nextRot.velX;
      rotState.velY = nextRot.velY;

      clusterGroup.rotation.x = rotState.rotX;
      clusterGroup.rotation.y = rotState.rotY;
      orbitRing.rotation.z = elapsed * 0.08;

      for (let i = 0; i < blockRigs.length; i++) {
        const rig = blockRigs[i];
        const isHovered = hoveredIdRef.current === rig.data.id;
        const isSelected = selectedIdRef.current === rig.data.id;

        // Smoothly slow spin when hovered so every face is effortless to read
        const targetSpin = prefersReducedMotion
          ? 0
          : isHovered
            ? rig.baseSpinSpeed * 0.12
            : rig.baseSpinSpeed;
        rig.currentSpinSpeed = expDamp(rig.currentSpinSpeed, targetSpin, 6.0, dt);
        rig.cubeMesh.rotateOnAxis(rig.spinAxis, rig.currentSpinSpeed * dt);

        // Subtle float & scale emphasis on hover / selection
        const floatY = prefersReducedMotion ? 0 : Math.sin(elapsed * 0.95 + i * 2.1) * 0.055;
        rig.pivot.position.y = rig.targetPos.y + floatY;

        const targetScale = isHovered ? 1.1 : isSelected ? 1.05 : 1.0;
        rig.currentScale = expDamp(rig.currentScale, targetScale, 8.0, dt);
        rig.pivot.scale.setScalar(rig.currentScale);

        const targetEdgeOpacity = isHovered ? 0.98 : isSelected ? 0.85 : 0.36;
        rig.edgeMat.opacity = expDamp(rig.edgeMat.opacity, targetEdgeOpacity, 8.0, dt);

        const targetEmissive = isHovered ? 0.22 : isSelected ? 0.1 : 0;
        for (let f = 0; f < rig.faceMats.length; f++) {
          const fm = rig.faceMats[f];
          fm.emissive.setHex(0xd8dce2);
          fm.emissiveIntensity = expDamp(fm.emissiveIntensity, targetEmissive, 8.0, dt);
        }
      }

      // Update silver struts connecting the 3 blocks
      const attr = linkGeo.getAttribute('position') as THREE.BufferAttribute;
      const pairs: Array<[number, number]> = [
        [0, 1],
        [1, 2],
        [2, 0],
      ];
      for (let i = 0; i < pairs.length; i++) {
        _vecA.copy(blockRigs[pairs[i][0]].pivot.position);
        _vecB.copy(blockRigs[pairs[i][1]].pivot.position);
        attr.setXYZ(i * 2, _vecA.x, _vecA.y, _vecA.z);
        attr.setXYZ(i * 2 + 1, _vecB.x, _vecB.y, _vecB.z);
      }
      attr.needsUpdate = true;

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        scheduleAfterDraw(
          renderer.getContext(),
          () => disposed,
          (id) => {
            timerId = id;
          },
          tick,
          85,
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
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointercancel', onPointerCancel);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposablesGeo.forEach((g) => g.dispose());
      disposablesMat.forEach((m) => m.dispose());
      disposablesTex.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeBlock =
    HERO_SKILL_BLOCKS.find((b) => b.id === (hoveredId || selectedId)) ||
    HERO_SKILL_BLOCKS[0];

  return (
    <div className="flex flex-col w-full">
      <div
        className="relative w-full h-[350px] sm:h-[400px] lg:h-[430px] border border-[var(--rule)] bg-[#050505]/40 select-none"
        data-testid="hero-skill-blocks"
        data-selected-block={selectedId}
      >
        <div
          ref={mountRef}
          role="img"
          className="relative z-10 w-full h-full"
          aria-label="3D cluster of three skill cubes: Backend & Data, Cloud & DevOps, and Full-Stack & Core."
        />

        {webglError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center">
            <p className="text-sm text-[var(--ink-muted)]">
              {activeBlock.title}
            </p>
          </div>
        )}
      </div>

      {/* Block Selection Strip */}
      <div
        role="group"
        aria-label="Skill blocks"
        className="grid grid-cols-3 border-x border-b border-[var(--rule)] divide-x divide-[var(--rule)] bg-[#050505]/85"
      >
        {HERO_SKILL_BLOCKS.map((block) => {
          const active = activeBlock.id === block.id;
          return (
            <button
              key={block.id}
              type="button"
              aria-pressed={selectedId === block.id}
              onClick={() => setSelectedId(block.id)}
              onMouseEnter={() => setHoveredId(block.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`px-3 py-2.5 text-left transition-colors duration-150 ${
                active
                  ? 'bg-[#E5E7EB] text-[#050505]'
                  : 'text-[#9CA3AF] hover:text-[#E5E7EB] hover:bg-[#0D0E10]'
              }`}
            >
              <span className="block text-[10px] font-meta-mono opacity-75">
                {block.index}
              </span>
              <span className="block text-xs sm:text-[13px] font-normal whitespace-nowrap truncate">
                {block.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Inspected Skill Group Caption */}
      <div className="border-x border-b border-[var(--rule)] bg-[#050505]/90 px-4 py-3.5">
        <p className="text-sm text-[#E5E7EB]">
          {activeBlock.faces.join('  ·  ')}
        </p>
        <p className="mt-1 text-[13px] text-[#9CA3AF] leading-relaxed">
          {activeBlock.description}
        </p>
      </div>
    </div>
  );
}
