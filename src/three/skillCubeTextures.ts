import * as THREE from 'three';

export interface SkillCubeTextureSet {
  materials: THREE.MeshPhysicalMaterial[];
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates a subtle deterministic brushed-metal linear bump map for all cube faces.
 */
export function createBrushedMetalBump(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let y = 0; y < 256; y++) {
      const tone = Math.floor(108 + rand() * 44);
      ctx.fillStyle = `rgb(${tone},${tone},${tone})`;
      ctx.fillRect(0, y, 256, 1);

      if (rand() > 0.72) {
        const sx = Math.floor(rand() * 200);
        const sw = Math.floor(28 + rand() * 96);
        const st = Math.floor(86 + rand() * 84);
        ctx.fillStyle = `rgb(${st},${st},${st})`;
        ctx.fillRect(sx, y, sw, 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = Math.min(4, maxAnisotropy);
  tex.needsUpdate = true;
  return tex;
}

function drawFaceCanvas(
  label: string,
  headerLabel: string,
  faceIndex: number,
  seedOffset: number,
): HTMLCanvasElement {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  // Base dark brushed anodized metal fill
  const bgGrad = ctx.createLinearGradient(0, 0, size, size);
  bgGrad.addColorStop(0, '#0C0C0F');
  bgGrad.addColorStop(0.45, '#131418');
  bgGrad.addColorStop(1, '#08080A');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, size, size);

  // Subtle horizontal brushed-metal lathe sheen
  let seed = 1013 + seedOffset * 137 + faceIndex * 53;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let y = 0; y < size; y += 2) {
    const alpha = 0.015 + rand() * 0.03;
    const tone = rand() > 0.5 ? 235 : 165;
    ctx.fillStyle = `rgba(${tone},${tone},${tone},${alpha.toFixed(3)})`;
    ctx.fillRect(0, y, size, 1);
  }

  // Crisp light-silver outer bevel hairline frame
  ctx.strokeStyle = 'rgba(229, 231, 235, 0.28)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, size - 20, size - 20);

  // Inner sharp silver architectural border
  ctx.strokeStyle = 'rgba(229, 231, 235, 0.58)';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, size - 56, size - 56);

  // Crisp corner registration ticks
  const tick = 16;
  ctx.strokeStyle = '#E5E7EB';
  ctx.lineWidth = 3;
  const corners = [
    [28, 28, 1, 1],
    [size - 28, 28, -1, 1],
    [28, size - 28, 1, -1],
    [size - 28, size - 28, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * tick);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * tick, cy);
    ctx.stroke();
  }

  // Top subtle category engraving
  ctx.fillStyle = 'rgba(156, 163, 175, 0.85)';
  ctx.font = '600 18px "Times New Roman", Times, Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(headerLabel.toUpperCase(), size / 2, 74);

  // Thin horizontal hairline below category
  ctx.strokeStyle = 'rgba(229, 231, 235, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(86, 104);
  ctx.lineTo(size - 86, 104);
  ctx.stroke();

  // Main skill typography — bold classic Times New Roman, auto-fit to prevent clipping
  const maxTextWidth = size - 104;
  const parts = label.includes(' / ') ? label.split(' / ') : [label];

  if (parts.length === 2) {
    let fontSize = 60;
    ctx.font = `700 ${fontSize}px "Times New Roman", Times, Georgia, serif`;
    while (
      fontSize > 34 &&
      (ctx.measureText(parts[0]).width > maxTextWidth ||
        ctx.measureText(parts[1]).width > maxTextWidth)
    ) {
      fontSize -= 2;
      ctx.font = `700 ${fontSize}px "Times New Roman", Times, Georgia, serif`;
    }
    ctx.fillStyle = '#F3F4F6';
    ctx.fillText(parts[0], size / 2, size / 2 - fontSize * 0.56);
    ctx.fillStyle = '#D1D5DB';
    ctx.fillText(parts[1], size / 2, size / 2 + fontSize * 0.56);
  } else {
    let fontSize = 70;
    ctx.font = `700 ${fontSize}px "Times New Roman", Times, Georgia, serif`;
    while (fontSize > 34 && ctx.measureText(label).width > maxTextWidth) {
      fontSize -= 2;
      ctx.font = `700 ${fontSize}px "Times New Roman", Times, Georgia, serif`;
    }
    ctx.fillStyle = '#F3F4F6';
    ctx.fillText(label, size / 2, size / 2);
  }

  // Thin horizontal hairline above footer index
  ctx.strokeStyle = 'rgba(229, 231, 235, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(86, size - 104);
  ctx.lineTo(size - 86, size - 104);
  ctx.stroke();

  // Bottom engraved face numeral
  ctx.fillStyle = 'rgba(156, 163, 175, 0.8)';
  ctx.font = '400 18px "Times New Roman", Times, Georgia, serif';
  ctx.fillText(`0${faceIndex + 1} / 06`, size / 2, size - 72);

  return canvas;
}

/**
 * Builds 6 distinct brushed black-metal MeshPhysicalMaterials with crisp Times New Roman
 * silver typography painted onto every face of a 3D skill cube.
 */
export function createSkillCubeMaterials(
  faces: [string, string, string, string, string, string],
  headerLabel: string,
  sharedBumpMap: THREE.CanvasTexture,
  maxAnisotropy: number,
  seedOffset = 0,
): { materials: THREE.MeshPhysicalMaterial[]; textures: THREE.CanvasTexture[] } {
  const textures: THREE.CanvasTexture[] = [];
  const materials: THREE.MeshPhysicalMaterial[] = [];

  for (let i = 0; i < 6; i++) {
    const canvas = drawFaceCanvas(faces[i], headerLabel, i, seedOffset);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(4, maxAnisotropy);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    textures.push(tex);

    const mat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: tex,
      bumpMap: sharedBumpMap,
      bumpScale: 0.008,
      metalness: 0.62,
      roughness: 0.34,
      clearcoat: 0.45,
      clearcoatRoughness: 0.24,
      emissive: 0x000000,
      emissiveIntensity: 0,
    });
    materials.push(mat);
  }

  return { materials, textures };
}
