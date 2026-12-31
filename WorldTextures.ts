import * as THREE from 'three';
import {makeTextureCrispPixel, pixelateCanvasTexture} from './PixelVoxelArt';

const DEFAULT_ANISOTROPY = 8;
/** Anything smaller than 8×8 loses all structure at mip level 0. */
const MIN_TEXTURE_SIZE = 8;

function createRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface CanvasTextureOptions {
  size?: number;
  designSize?: number;
  repeatX?: number;
  repeatY?: number;
  isColor?: boolean;
  clamp?: boolean;
  anisotropy?: number;
  name?: string;
}

function makeCanvasTexture(
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  {
    size = 64,
    designSize,
    repeatX = 1,
    repeatY = 1,
    isColor = true,
    clamp = false,
    anisotropy = DEFAULT_ANISOTROPY,
    name,
  }: CanvasTextureOptions = {},
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not acquire a 2D canvas context for procedural texture');
  }
  const logical = designSize ?? size;
  if (logical !== size) {
    ctx.save();
    ctx.scale(size / logical, size / logical);
    draw(ctx, logical, logical);
    ctx.restore();
  } else {
    draw(ctx, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  if (name) tex.name = name;
  tex.wrapS = tex.wrapT = clamp
    ? THREE.ClampToEdgeWrapping
    : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Converts a height or albedo CanvasTexture into a true tangent-space RGB
 * Normal Map using perceptual luminance and wrapped Sobel gradients (seamless across tile borders!).
 */
function buildNormalFromHeight(
  srcTex: THREE.CanvasTexture,
  strength: number,
  anisotropy: number,
  name: string,
): THREE.CanvasTexture {
  const srcCanvas = srcTex.image as HTMLCanvasElement;
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const sCtx = srcCanvas.getContext('2d');
  if (!sCtx) {
    throw new Error(`Could not read source canvas pixels for normal map "${name}"`);
  }
  const srcData = sCtx.getImageData(0, 0, w, h).data;

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const oCtx = outCanvas.getContext('2d');
  if (!oCtx) {
    throw new Error(`Could not acquire a 2D canvas context for normal map "${name}"`);
  }
  const outImg = oCtx.createImageData(w, h);
  const dst = outImg.data;

  // Precompute luminance once per texel instead of 8× per pixel in the Sobel loop.
  const lum = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const o = i * 4;
    // Perceptual luminance handles green foliage, slate stone, ochre earth & dark roofs evenly!
    lum[i] = (srcData[o] * 0.299 + srcData[o + 1] * 0.587 + srcData[o + 2] * 0.114) / 255;
  }
  const sample = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return lum[wy * w + wx];
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.hypot(dx, dy, dz);

      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }
  oCtx.putImageData(outImg, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.name = name;
  // Normal maps are linear data, never sRGB-decoded.
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = srcTex.wrapS;
  tex.wrapT = srcTex.wrapT;
  tex.repeat.copy(srcTex.repeat);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

interface CobbleStone {
  x: number;
  y: number;
  w: number;
  h: number;
  radius: number;
}

const COBBLE_ROWS = 20;
const COBBLE_COLS = 14;

const COBBLE_PALETTE = [
  '#c7b589',
  '#bda87c',
  '#d1bf93',
  '#a89d72',
  '#9f966a',
  '#b2a57a',
  '#cbb283',
  '#968d64',
  '#ab956c',
] as const;

function generateCobbleLayout(seed: number, size: number): CobbleStone[] {
  const rng = createRng(seed);
  const rowH = size / COBBLE_ROWS;
  const colW = size / COBBLE_COLS;
  const stones: CobbleStone[] = [];
  for (let r = 0; r < COBBLE_ROWS; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= COBBLE_COLS; c++) {
      const x = c * colW + offset + (rng() - 0.5) * 2.5;
      const y = r * rowH + (rng() - 0.5) * 2;
      const w = colW * (0.86 + rng() * 0.09);
      const h = rowH * (0.8 + rng() * 0.12);
      stones.push({x, y, w, h, radius: Math.min(w, h) * 0.28});
    }
  }
  return stones;
}

export interface WorldTextureSet {
  cobbleMap: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  cobbleNormal: THREE.CanvasTexture;
  autumnGroundMap: THREE.CanvasTexture;
  groundNormal: THREE.CanvasTexture;
  leafPatchMap: THREE.CanvasTexture;
  roofShingleMap: THREE.CanvasTexture;
  roofNormal: THREE.CanvasTexture;
  plasterWallMap: THREE.CanvasTexture;
  plasterNormal: THREE.CanvasTexture;
  stoneWallMap: THREE.CanvasTexture;
  stoneWallNormal: THREE.CanvasTexture;
  woodMap: THREE.CanvasTexture;
  woodNormal: THREE.CanvasTexture;
  foliageMap: THREE.CanvasTexture;
  foliageNormal: THREE.CanvasTexture;
  rockMap: THREE.CanvasTexture;
  rockNormal: THREE.CanvasTexture;
  rugMap: THREE.CanvasTexture;
  greenSignMap: THREE.CanvasTexture;
  redSignMap: THREE.CanvasTexture;
  awningMap: THREE.CanvasTexture;
  hazeMap: THREE.CanvasTexture;
  roadHighwayMap: THREE.CanvasTexture;
  roadHighwayNormal: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  sidewalkNormal: THREE.CanvasTexture;
  pathwayMap: THREE.CanvasTexture;
  pathwayNormal: THREE.CanvasTexture;
  dispose: () => void;
}

export interface WorldTextureOptions {
  scale?: number;
  anisotropy?: number;
}

/**
 * Generates crisp procedural pixel-art color maps AND 1:1 texel-aligned Sobel
 * tangent-space Normal Maps (built strictly AFTER pixelation with perceptual
 * luminance + mipmapped anti-shimmer on wide terrain/road surfaces!).
 */
export function buildWorldTextures(options: WorldTextureOptions = {}): WorldTextureSet {
  const {scale = 1, anisotropy = DEFAULT_ANISOTROPY} = options;
  // Draw procedurals at compact logical resolutions matching their final crisp pixel-art
  // dimensions (~3–4× faster than painting 512px canvases and throwing 96% away!).
  const compactCap = (base: number) =>
    Math.max(MIN_TEXTURE_SIZE, Math.min(128, Math.round(base * scale * 0.25)));
  const scaledSize = (base: number) =>
    base >= 256 ? Math.max(48, compactCap(base)) : Math.max(MIN_TEXTURE_SIZE, Math.round(base * scale * 0.5));

  const tracked: THREE.CanvasTexture[] = [];
  const track = <T extends THREE.CanvasTexture>(tex: T): T => {
    tracked.push(tex);
    return tex;
  };

  // 1. Cobblestone plaza + matching height bump map
  const cobbleSize = scaledSize(512);
  const cobbleLayout = generateCobbleLayout(101, 512);

  const cobbleMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(101);
        ctx.fillStyle = '#2d2319';
        ctx.fillRect(0, 0, w, h);
        for (const stone of cobbleLayout) {
          const {x, y, w: bw, h: bh, radius} = stone;
          const cx = x + bw * 0.5;
          const cy = y + bh * 0.5;
          ctx.fillStyle = COBBLE_PALETTE[Math.floor(rng() * COBBLE_PALETTE.length)];
          ctx.beginPath();
          ctx.roundRect(x + 1.5, y + 1.5, bw - 2, bh - 2, radius);
          ctx.fill();

          const bevel = ctx.createLinearGradient(x, y, x, y + bh);
          bevel.addColorStop(0, 'rgba(255, 246, 214, 0.36)');
          bevel.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
          bevel.addColorStop(1, 'rgba(28, 18, 10, 0.42)');
          ctx.fillStyle = bevel;
          ctx.beginPath();
          ctx.roundRect(x + 1.5, y + 1.5, bw - 2, bh - 2, radius);
          ctx.fill();

          if (rng() < 0.26) {
            ctx.fillStyle = 'rgba(104, 124, 62, 0.26)';
            ctx.beginPath();
            ctx.arc(cx + (rng() - 0.5) * 10, cy + (rng() - 0.5) * 7, 3 + rng() * 4.5, 0, Math.PI * 2);
            ctx.fill();
          }
          if (rng() < 0.22) {
            ctx.fillStyle = 'rgba(176, 98, 42, 0.22)';
            ctx.beginPath();
            ctx.arc(cx + (rng() - 0.5) * 9, cy + (rng() - 0.5) * 6, 2 + rng() * 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = 'rgba(255,245,220,0.09)';
        for (let i = 0; i < 850; i++) ctx.fillRect(rng() * w, rng() * h, 2, 2);
        ctx.fillStyle = 'rgba(30,22,14,0.14)';
        for (let i = 0; i < 850; i++) ctx.fillRect(rng() * w, rng() * h, 2, 2);
      },
      {size: cobbleSize, designSize: 512, repeatX: 5, repeatY: 5, isColor: true, anisotropy, name: 'cobbleMap'},
    ),
  );

  const cobbleBump = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(101);
        ctx.fillStyle = '#121212';
        ctx.fillRect(0, 0, w, h);
        for (const stone of cobbleLayout) {
          const shade = Math.floor(185 + rng() * 65);
          ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
          ctx.beginPath();
          ctx.roundRect(stone.x + 1.5, stone.y + 1.5, stone.w - 2, stone.h - 2, stone.radius);
          ctx.fill();
        }
      },
      {size: cobbleSize, designSize: 512, repeatX: 5, repeatY: 5, isColor: false, anisotropy, name: 'cobbleBump'},
    ),
  );

  // 2. Autumn meadow & earth
  const autumnGroundMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(202);
        ctx.fillStyle = '#6c5a37';
        ctx.fillRect(0, 0, w, h);
        const patchColors = ['#7d683b', '#586132', '#8e5d33', '#a4703c'] as const;
        ctx.globalAlpha = 0.5;
        for (let ci = 0; ci < patchColors.length; ci++) {
          ctx.fillStyle = patchColors[ci];
          for (let i = 0; i < 420; i++) {
            const sz = 3 + rng() * 8;
            ctx.fillRect(rng() * w, rng() * h, sz, sz);
          }
        }
        ctx.globalAlpha = 1;
        ctx.strokeStyle = 'rgba(130, 140, 62, 0.34)';
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 520; i++) {
          const bx = rng() * w;
          const by = rng() * h;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + (rng() - 0.5) * 6, by - 5 - rng() * 6);
          ctx.stroke();
        }
        for (let i = 0; i < 380; i++) {
          ctx.fillStyle = rng() > 0.45 ? '#b35724' : '#c98834';
          ctx.beginPath();
          ctx.ellipse(rng() * w, rng() * h, 3 + rng() * 3, 1.5 + rng() * 2, rng() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      {size: scaledSize(512), designSize: 512, repeatX: 1, repeatY: 1, isColor: true, anisotropy, name: 'autumnGroundMap'},
    ),
  );

  // 3. Organic autumn dirt / leaf patch overlay
  const leafPatchMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(303);
        ctx.clearRect(0, 0, w, h);
        const grad = ctx.createRadialGradient(w / 2, h / 2, w * 0.08, w / 2, h / 2, w * 0.48);
        grad.addColorStop(0, 'rgba(136, 78, 36, 0.92)');
        grad.addColorStop(0.58, 'rgba(122, 70, 34, 0.72)');
        grad.addColorStop(1, 'rgba(122, 70, 34, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 600; i++) {
          const ang = rng() * Math.PI * 2;
          const dist = Math.pow(rng(), 0.7) * w * 0.44;
          ctx.fillStyle = rng() < 0.4 ? '#b85c25' : rng() < 0.75 ? '#8f431f' : '#c98c3c';
          ctx.globalAlpha = 0.72 * (1 - dist / (w * 0.48));
          ctx.beginPath();
          ctx.ellipse(w / 2 + Math.cos(ang) * dist, h / 2 + Math.sin(ang) * dist, 2.5 + rng() * 3.5, 1.4 + rng() * 2, rng() * Math.PI, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      },
      {size: scaledSize(256), designSize: 256, isColor: true, clamp: true, anisotropy, name: 'leafPatchMap'},
    ),
  );

  // 4. Slate roof shingles
  const roofSize = scaledSize(256);
  const roofShingleMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(404);
        ctx.fillStyle = '#252220';
        ctx.fillRect(0, 0, w, h);
        const rows = 12;
        const cols = 10;
        const rh = h / rows;
        const rw = w / cols;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * (rw * 0.5);
          for (let c = -1; c <= cols; c++) {
            const x = c * rw + off;
            const y = r * rh;
            const base = 54 + Math.floor(rng() * 34);
            ctx.fillStyle = `rgb(${base + 6}, ${base + 2}, ${base - 4})`;
            ctx.beginPath();
            ctx.roundRect(x + 1, y + 1, rw - 2, rh - 2, 3);
            ctx.fill();
            ctx.fillStyle = 'rgba(0,0,0,0.42)';
            ctx.fillRect(x, y + rh - 3, rw, 3);
            if (rng() < 0.16) {
              ctx.fillStyle = 'rgba(95, 110, 62, 0.28)';
              ctx.fillRect(x + 2, y + 3, rw * 0.5, rh * 0.45);
            }
          }
        }
      },
      {size: roofSize, designSize: 256, repeatX: 2.5, repeatY: 2.5, isColor: true, anisotropy, name: 'roofShingleMap'},
    ),
  );

  // 5. Warm stucco plaster wall
  const plasterWallMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(505);
        ctx.fillStyle = '#baa78b';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(242, 230, 206, 0.2)';
        for (let i = 0; i < 850; i++) {
          const s = 2 + rng() * 4.5;
          ctx.fillRect(rng() * w, rng() * h, s, s);
        }
        ctx.fillStyle = 'rgba(95, 76, 54, 0.22)';
        for (let i = 0; i < 850; i++) {
          const s = 2 + rng() * 4.5;
          ctx.fillRect(rng() * w, rng() * h, s, s);
        }
        const grad = ctx.createLinearGradient(0, h * 0.65, 0, h);
        grad.addColorStop(0, 'rgba(65, 48, 30, 0)');
        grad.addColorStop(1, 'rgba(65, 48, 30, 0.35)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, h * 0.65, w, h * 0.35);
      },
      {size: scaledSize(256), designSize: 256, repeatX: 1.5, repeatY: 1.5, isColor: true, anisotropy, name: 'plasterWallMap'},
    ),
  );

  // 6. Rough stacked stone wall
  const stoneWallMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(606);
        ctx.fillStyle = '#241e19';
        ctx.fillRect(0, 0, w, h);
        const rows = 8;
        const rh = h / rows;
        for (let r = 0; r < rows; r++) {
          let x = (r % 2) * -28;
          while (x < w) {
            const bw = 54 + rng() * 44;
            const v = 90 + Math.floor(rng() * 52);
            ctx.fillStyle = `rgb(${v + 12}, ${v + 4}, ${v - 8})`;
            ctx.beginPath();
            ctx.roundRect(x + 2, r * rh + 2, bw - 4, rh - 4, 7);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,235,200,0.16)';
            ctx.fillRect(x + 4, r * rh + 4, bw - 10, rh * 0.25);
            x += bw;
          }
        }
      },
      {size: scaledSize(256), designSize: 256, repeatX: 2.5, repeatY: 1.4, isColor: true, anisotropy, name: 'stoneWallMap'},
    ),
  );

  // 7. Bark & timber grain texture
  const woodSize = scaledSize(256);
  const woodMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(707);
        ctx.fillStyle = '#4e331f';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 64; i++) {
          const x = (i / 64) * w;
          const bw = 2 + rng() * 6;
          const dark = rng() > 0.45;
          ctx.fillStyle = dark ? 'rgba(32, 18, 10, 0.48)' : 'rgba(138, 96, 58, 0.36)';
          ctx.fillRect(x, 0, bw, h);
        }
        const vg = ctx.createLinearGradient(0, 0, 0, h);
        vg.addColorStop(0, 'rgba(255, 224, 178, 0.2)');
        vg.addColorStop(0.55, 'rgba(0,0,0,0)');
        vg.addColorStop(1, 'rgba(20, 12, 6, 0.36)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = 'rgba(22, 12, 6, 0.42)';
        for (let i = 0; i < 28; i++) {
          ctx.beginPath();
          ctx.ellipse(rng() * w, rng() * h, 4 + rng() * 8, 1.5 + rng() * 2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      },
      {size: woodSize, designSize: 256, repeatX: 1.5, repeatY: 2.0, isColor: true, anisotropy, name: 'woodMap'},
    ),
  );

  // 8. Dappled foliage leaf-cluster texture
  const foliageSize = scaledSize(256);
  const foliageMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(808);
        ctx.fillStyle = '#9c9c9c';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          const shade = 140 + Math.floor(rng() * 115);
          ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
          ctx.beginPath();
          ctx.ellipse(
            rng() * w,
            rng() * h,
            6 + rng() * 9,
            4 + rng() * 6,
            rng() * Math.PI,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
        const lg = ctx.createLinearGradient(0, 0, 0, h);
        lg.addColorStop(0, 'rgba(255, 245, 210, 0.28)');
        lg.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
        lg.addColorStop(1, 'rgba(18, 22, 16, 0.34)');
        ctx.fillStyle = lg;
        ctx.fillRect(0, 0, w, h);
      },
      {size: foliageSize, designSize: 256, repeatX: 2, repeatY: 2, isColor: true, anisotropy, name: 'foliageMap'},
    ),
  );

  // 9. Stratified boulder rock texture
  const rockSize = scaledSize(256);
  const rockMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(909);
        ctx.fillStyle = '#756c61';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 180; i++) {
          const v = 78 + Math.floor(rng() * 88);
          ctx.fillStyle = `rgba(${v + 4}, ${v}, ${v - 6}, 0.55)`;
          ctx.fillRect(rng() * w, rng() * h, 10 + rng() * 34, 4 + rng() * 12);
        }
        const rg = ctx.createLinearGradient(0, 0, w, h);
        rg.addColorStop(0, 'rgba(235, 220, 195, 0.22)');
        rg.addColorStop(1, 'rgba(28, 24, 34, 0.34)');
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(30, 24, 20, 0.42)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 24; i++) {
          const sx = rng() * w;
          const sy = rng() * h;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + (rng() - 0.5) * 48, sy + (rng() - 0.5) * 32);
          ctx.stroke();
        }
      },
      {size: rockSize, designSize: 256, repeatX: 1.5, repeatY: 1.5, isColor: true, anisotropy, name: 'rockMap'},
    ),
  );

  // 10. Woven rug, signs, awning, haze
  const rugMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        ctx.fillStyle = '#2a201b';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#c89b4b';
        ctx.lineWidth = 10;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.fillStyle = '#6f2621';
        ctx.fillRect(28, 28, w - 56, h - 56);
        ctx.strokeStyle = '#e0be78';
        ctx.lineWidth = 4;
        ctx.strokeRect(42, 42, w - 84, h - 84);
        ctx.fillStyle = '#334d36';
        ctx.beginPath();
        ctx.moveTo(w / 2, 62);
        ctx.lineTo(w - 66, h / 2);
        ctx.lineTo(w / 2, h - 62);
        ctx.lineTo(66, h / 2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e0be78';
        ctx.stroke();
        ctx.fillStyle = '#c89b4b';
        ctx.beginPath();
        ctx.moveTo(w / 2, h / 2 - 28);
        ctx.lineTo(w / 2 + 28, h / 2);
        ctx.lineTo(w / 2, h / 2 + 28);
        ctx.lineTo(w / 2 - 28, h / 2);
        ctx.closePath();
        ctx.fill();
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#e0be78' : '#b23b2c';
          ctx.fillRect(24 + i * 18, 16, 9, 10);
          ctx.fillRect(24 + i * 18, h - 26, 9, 10);
        }
      },
      {size: scaledSize(256), designSize: 256, isColor: true, clamp: true, anisotropy, name: 'rugMap'},
    ),
  );

  const greenSignMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        ctx.fillStyle = '#e8e5d8';
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = '#2d3b32';
        ctx.lineWidth = 10;
        ctx.strokeRect(6, 6, w - 12, h - 12);
        ctx.fillStyle = '#2f8245';
        ctx.beginPath();
        ctx.moveTo(w * 0.2, h * 0.14);
        ctx.lineTo(w * 0.8, h * 0.14);
        ctx.lineTo(w * 0.8, h * 0.56);
        ctx.quadraticCurveTo(w * 0.8, h * 0.84, w * 0.5, h * 0.9);
        ctx.quadraticCurveTo(w * 0.2, h * 0.84, w * 0.2, h * 0.56);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#f5f2e6';
        ctx.lineWidth = 8;
        ctx.stroke();
        ctx.fillStyle = '#f7f5eb';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.5, w * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(w * 0.44, h * 0.3, w * 0.12, h * 0.14);
      },
      {size: scaledSize(128), designSize: 128, isColor: true, clamp: true, anisotropy, name: 'greenSignMap'},
    ),
  );

  const redSignMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        ctx.fillStyle = '#dfd8c8';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#9c2c24';
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f5ead4';
        ctx.fillRect(w * 0.44, h * 0.28, w * 0.12, h * 0.44);
        ctx.fillRect(w * 0.3, h * 0.44, w * 0.4, h * 0.12);
      },
      {size: scaledSize(128), designSize: 128, isColor: true, clamp: true, anisotropy, name: 'redSignMap'},
    ),
  );

  const awningMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const stripes = 8;
        const sw = w / stripes;
        for (let i = 0; i < stripes; i++) {
          ctx.fillStyle = i % 2 === 0 ? '#4e6f36' : '#3d5a29';
          ctx.fillRect(i * sw, 0, sw, h);
        }
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, 'rgba(255,240,190,0.16)');
        grad.addColorStop(1, 'rgba(20,28,12,0.28)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      },
      {size: scaledSize(256), designSize: 256, isColor: true, anisotropy, name: 'awningMap'},
    ),
  );

  const hazeMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const gr = ctx.createLinearGradient(0, h, 0, 0);
        gr.addColorStop(0, 'rgba(62, 49, 36, 1)');
        gr.addColorStop(0.5, 'rgba(54, 42, 31, 0.55)');
        gr.addColorStop(1, 'rgba(43, 36, 29, 0)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, 0, w, h);
      },
      {size: scaledSize(16), isColor: true, clamp: true, anisotropy, name: 'hazeMap'},
    ),
  );

  // 11. Realistic Paved Highway Road with dashed cream centerline & stone gutters
  const roadHighwayMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(1111);
        ctx.fillStyle = '#484548';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 650; i++) {
          const s = 4 + rng() * 10;
          ctx.fillStyle = rng() > 0.5 ? 'rgba(130,124,120,0.22)' : 'rgba(28,24,28,0.28)';
          ctx.fillRect(rng() * w, rng() * h, s, s);
        }
        ctx.fillStyle = '#b4a58a';
        ctx.fillRect(0, 0, w, Math.round(h * 0.085));
        ctx.fillRect(0, Math.round(h * 0.915), w, Math.round(h * 0.085));
        ctx.fillStyle = '#6b6257';
        ctx.fillRect(0, Math.round(h * 0.085), w, 6);
        ctx.fillRect(0, Math.round(h * 0.915) - 6, w, 6);
        ctx.fillStyle = 'rgba(248,244,232,0.58)';
        ctx.fillRect(0, Math.round(h * 0.125), w, 6);
        ctx.fillRect(0, Math.round(h * 0.875) - 6, w, 6);
        ctx.fillStyle = '#f5dc93';
        ctx.fillRect(Math.round(w * 0.1), Math.round(h * 0.48), Math.round(w * 0.34), Math.round(h * 0.045));
        ctx.fillRect(Math.round(w * 0.6), Math.round(h * 0.48), Math.round(w * 0.34), Math.round(h * 0.045));
      },
      {size: scaledSize(256), designSize: 256, repeatX: 1, repeatY: 1, isColor: true, anisotropy, name: 'roadHighwayMap'},
    ),
  );

  // 12. Cut Limestone Flagstone Sidewalk Slabs with crisp dark mortar joints
  const sidewalkMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(1212);
        ctx.fillStyle = '#5c5346';
        ctx.fillRect(0, 0, w, h);
        const cols = 4;
        const rows = 2;
        const cw = w / cols;
        const rh = h / rows;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const shade = 188 + Math.floor(rng() * 28);
            ctx.fillStyle = `rgb(${shade}, ${shade - 10}, ${shade - 26})`;
            ctx.fillRect(c * cw + 4, r * rh + 4, cw - 8, rh - 8);
            ctx.fillStyle = 'rgba(255,248,232,0.28)';
            ctx.fillRect(c * cw + 4, r * rh + 4, cw - 8, 8);
          }
        }
      },
      {size: scaledSize(128), designSize: 128, repeatX: 1, repeatY: 1, isColor: true, anisotropy, name: 'sidewalkMap'},
    ),
  );

  // 13. Storybook Gravel & Steppingstone Garden Pathway
  const pathwayMap = track(
    makeCanvasTexture(
      (ctx, w, h) => {
        const rng = createRng(1313);
        ctx.fillStyle = '#9b835b';
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          ctx.fillStyle = rng() > 0.5 ? 'rgba(218,196,154,0.34)' : 'rgba(84,64,38,0.28)';
          ctx.fillRect(rng() * w, rng() * h, 6, 4);
        }
        ctx.fillStyle = '#6f5c3f';
        ctx.fillRect(0, 0, w, 12);
        ctx.fillRect(0, h - 12, w, 12);
        for (let i = 0; i < 4; i++) {
          const sx = i * (w / 4) + 12;
          const sy = h * 0.5 + (i % 2 === 0 ? -16 : 16);
          ctx.fillStyle = '#d4c39e';
          ctx.fillRect(sx, sy - 20, w / 4 - 28, 38);
          ctx.strokeStyle = 'rgba(65,52,36,0.3)';
          ctx.strokeRect(sx, sy - 20, w / 4 - 28, 38);
        }
      },
      {size: scaledSize(128), designSize: 128, repeatX: 1, repeatY: 1, isColor: true, anisotropy, name: 'pathwayMap'},
    ),
  );

  // STEP 1: Pixelate ALL albedo & bump canvases FIRST into the crisp HD-2D pixel-art style
  pixelateCanvasTexture(cobbleMap, 48, 0);
  pixelateCanvasTexture(cobbleBump, 48, 0);
  pixelateCanvasTexture(autumnGroundMap, 48, 0);
  pixelateCanvasTexture(leafPatchMap, 32, 0);
  pixelateCanvasTexture(roofShingleMap, 40, 0);
  pixelateCanvasTexture(plasterWallMap, 32, 0);
  pixelateCanvasTexture(stoneWallMap, 40, 0);
  pixelateCanvasTexture(woodMap, 32, 0);
  pixelateCanvasTexture(foliageMap, 32, 0);
  pixelateCanvasTexture(rockMap, 32, 0);
  pixelateCanvasTexture(rugMap, 48, 0);
  pixelateCanvasTexture(greenSignMap, 28, 0);
  pixelateCanvasTexture(redSignMap, 28, 0);
  pixelateCanvasTexture(awningMap, 32, 0);
  pixelateCanvasTexture(roadHighwayMap, 48, 0);
  pixelateCanvasTexture(sidewalkMap, 32, 0);
  pixelateCanvasTexture(pathwayMap, 32, 0);

  // STEP 2: Build every tangent-space Normal Map directly from its pixelated source (1:1 texel alignment!)
  const cobbleNormal = track(buildNormalFromHeight(cobbleBump, 2.8, anisotropy, 'cobbleNormal'));
  const groundNormal = track(buildNormalFromHeight(autumnGroundMap, 1.9, anisotropy, 'groundNormal'));
  const roofNormal = track(buildNormalFromHeight(roofShingleMap, 2.6, anisotropy, 'roofNormal'));
  const plasterNormal = track(buildNormalFromHeight(plasterWallMap, 2.1, anisotropy, 'plasterNormal'));
  const stoneWallNormal = track(buildNormalFromHeight(stoneWallMap, 3.0, anisotropy, 'stoneWallNormal'));
  const woodNormal = track(buildNormalFromHeight(woodMap, 2.8, anisotropy, 'woodNormal'));
  const foliageNormal = track(buildNormalFromHeight(foliageMap, 2.4, anisotropy, 'foliageNormal'));
  const rockNormal = track(buildNormalFromHeight(rockMap, 3.0, anisotropy, 'rockNormal'));
  const roadHighwayNormal = track(buildNormalFromHeight(roadHighwayMap, 2.0, anisotropy, 'roadHighwayNormal'));
  const sidewalkNormal = track(buildNormalFromHeight(sidewalkMap, 2.5, anisotropy, 'sidewalkNormal'));
  const pathwayNormal = track(buildNormalFromHeight(pathwayMap, 2.4, anisotropy, 'pathwayNormal'));

  // STEP 3: Crisp pixel close-up (Nearest magFilter) + mipmapped anti-shimmer far away on wide ground/road surfaces!
  const enableAntiShimmerMips = (tex: THREE.CanvasTexture) => {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = anisotropy;
    tex.needsUpdate = true;
  };
  [
    cobbleMap,
    cobbleBump,
    cobbleNormal,
    autumnGroundMap,
    groundNormal,
    roadHighwayMap,
    roadHighwayNormal,
    sidewalkMap,
    sidewalkNormal,
    pathwayMap,
    pathwayNormal,
    roofShingleMap,
    roofNormal,
    rockMap,
    rockNormal,
  ].forEach(enableAntiShimmerMips);

  // Small vertical props & signs stay crisp NearestFilter at all angles
  [
    plasterWallMap,
    plasterNormal,
    stoneWallMap,
    stoneWallNormal,
    woodMap,
    woodNormal,
    foliageMap,
    foliageNormal,
    rugMap,
    greenSignMap,
    redSignMap,
    awningMap,
  ].forEach(makeTextureCrispPixel);

  return {
    cobbleMap,
    cobbleBump,
    cobbleNormal,
    autumnGroundMap,
    groundNormal,
    leafPatchMap,
    roofShingleMap,
    roofNormal,
    plasterWallMap,
    plasterNormal,
    stoneWallMap,
    stoneWallNormal,
    woodMap,
    woodNormal,
    foliageMap,
    foliageNormal,
    rockMap,
    rockNormal,
    rugMap,
    greenSignMap,
    redSignMap,
    awningMap,
    hazeMap,
    roadHighwayMap,
    roadHighwayNormal,
    sidewalkMap,
    sidewalkNormal,
    pathwayMap,
    pathwayNormal,
    dispose: () => {
      for (const tex of tracked) tex.dispose();
      tracked.length = 0;
    },
  };
}

interface CachedTextureEntry {
  set: WorldTextureSet;
  /** The real GPU disposer, kept private so scene-level dispose() stays a no-op. */
  release: () => void;
}

const cachedTextureSets = new Map<string, CachedTextureEntry>();

export function getCachedWorldTextures(
  options: WorldTextureOptions = {},
): WorldTextureSet {
  const scale = options.scale ?? 1;
  const anisotropy = options.anisotropy ?? DEFAULT_ANISOTROPY;
  const key = `${scale}:${anisotropy}`;
  const existing = cachedTextureSets.get(key);
  if (existing) return existing.set;
  const built = buildWorldTextures({scale, anisotropy});
  const shared: WorldTextureSet = {
    ...built,
    dispose: () => {
      // Retained in module cache across scene remounts; call disposeCachedWorldTextures() to free GPU memory.
    },
  };
  cachedTextureSets.set(key, {set: shared, release: built.dispose});
  return shared;
}

export function disposeCachedWorldTextures(): void {
  for (const entry of cachedTextureSets.values()) entry.release();
  cachedTextureSets.clear();
}
