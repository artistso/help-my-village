import * as THREE from 'three';

/**
 * Shared HD-2D Pixel-Art & Greedy-Meshed 3D Extruded Voxel Builder
 *
 * Converts crisp ASCII pixel-art matrices into genuine, single-draw-call
 * 3D extruded `BufferGeometry` meshes with:
 * - Greedy horizontal run merging (tiny triangle count, crisp 90-degree edges)
 * - Automatic face-direction shading (top sunlit, sides 0.8x, bottom 0.64x, back 0.84x)
 * - Baked linear-space vertex colors (works seamlessly with ACES Filmic & rim light!)
 * - Optional extruded pixel silhouette grounding at exact local `Y = 0`
 */

const _tmpCol = new THREE.Color();

export interface ExtrudedPixelOptions {
  /** World-space width/height of one logical pixel. */
  pixelSize?: number;
  /** World-space extrusion depth along Z. */
  depth?: number;
  /** If true, aligns bottom-most opaque pixel strictly to local Y = 0. */
  groundAtZero?: boolean;
  /** Subtle directional shading applied to extruded side/top/bottom faces. */
  directionalShade?: boolean;
  /** Optional dark rear-edge bevel tint mixed into side walls for HD-2D pop. */
  sideDarken?: number;
}

/**
 * Builds a single crisp 3D extruded voxel `BufferGeometry` from a 2D ASCII pixel matrix.
 * Characters `.` or `' '` are transparent; all other chars look up hex color in `palette`.
 */
export function buildExtrudedPixelGeometry(
  grid: readonly string[],
  palette: Readonly<Record<string, string>>,
  options: ExtrudedPixelOptions = {},
): THREE.BufferGeometry {
  const {
    pixelSize = 0.08,
    depth = 0.16,
    groundAtZero = true,
    directionalShade = true,
    sideDarken = 0.82,
  } = options;

  const rows = grid.length;
  const cols = rows > 0 ? Math.max(...grid.map((r) => r.length)) : 0;

  const isOpaque = (r: number, c: number): boolean => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return false;
    const ch = grid[r][c];
    return Boolean(ch && ch !== '.' && ch !== ' ' && palette[ch]);
  };

  // Find vertical bounds so groundAtZero rests the bottom-most pixel strictly on Y = 0
  let maxOpaqueRow = -1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (isOpaque(r, c)) maxOpaqueRow = r;
    }
  }
  const baseRow = groundAtZero && maxOpaqueRow >= 0 ? maxOpaqueRow + 1 : rows;
  const halfW = (cols * pixelSize) * 0.5;
  const halfD = depth * 0.5;

  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  let vertCount = 0;

  const pushQuad = (
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    x2: number, y2: number, z2: number,
    x3: number, y3: number, z3: number,
    nx: number, ny: number, nz: number,
    hex: string,
    shade: number,
  ) => {
    _tmpCol.set(hex);
    const cr = _tmpCol.r * shade;
    const cg = _tmpCol.g * shade;
    const cb = _tmpCol.b * shade;

    positions.push(
      x0, y0, z0,
      x1, y1, z1,
      x2, y2, z2,
      x3, y3, z3,
    );
    for (let k = 0; k < 4; k++) {
      normals.push(nx, ny, nz);
      colors.push(cr, cg, cb);
    }
    indices.push(
      vertCount, vertCount + 1, vertCount + 2,
      vertCount, vertCount + 2, vertCount + 3,
    );
    vertCount += 4;
  };

  // Greedy horizontal run merge per row for minimal triangles & ultra-fast rendering
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    let c = 0;
    while (c < cols) {
      const ch = row[c];
      const hex = ch && ch !== '.' && ch !== ' ' ? palette[ch] : undefined;
      if (!hex) {
        c++;
        continue;
      }
      let runEnd = c + 1;
      while (runEnd < cols && row[runEnd] === ch) runEnd++;

      const x0 = c * pixelSize - halfW;
      const x1 = runEnd * pixelSize - halfW;
      const y1 = (baseRow - r) * pixelSize;
      const y0 = y1 - pixelSize;

      // Front face (+Z) — slightly sunlit
      pushQuad(
        x0, y0, halfD,
        x1, y0, halfD,
        x1, y1, halfD,
        x0, y1, halfD,
        0, 0, 1,
        hex,
        directionalShade ? 1.0 : 1.0,
      );
      // Back face (-Z) — slightly softer
      pushQuad(
        x1, y0, -halfD,
        x0, y0, -halfD,
        x0, y1, -halfD,
        x1, y1, -halfD,
        0, 0, -1,
        hex,
        directionalShade ? 0.92 : 1.0,
      );

      // Left cap (-X) only if exposed
      if (!isOpaque(r, c - 1)) {
        pushQuad(
          x0, y0, -halfD,
          x0, y0, halfD,
          x0, y1, halfD,
          x0, y1, -halfD,
          -1, 0, 0,
          hex,
          directionalShade ? sideDarken : 1.0,
        );
      }
      // Right cap (+X) only if exposed
      if (!isOpaque(r, runEnd)) {
        pushQuad(
          x1, y0, halfD,
          x1, y0, -halfD,
          x1, y1, -halfD,
          x1, y1, halfD,
          1, 0, 0,
          hex,
          directionalShade ? sideDarken * 0.94 : 1.0,
        );
      }

      // Top & bottom caps along exposed segments of the run
      for (let k = c; k < runEnd; k++) {
        const kx0 = k * pixelSize - halfW;
        const kx1 = kx0 + pixelSize;
        if (!isOpaque(r - 1, k)) {
          pushQuad(
            kx0, y1, halfD,
            kx1, y1, halfD,
            kx1, y1, -halfD,
            kx0, y1, -halfD,
            0, 1, 0,
            hex,
            directionalShade ? 1.08 : 1.0,
          );
        }
        if (!isOpaque(r + 1, k)) {
          pushQuad(
            kx0, y0, -halfD,
            kx1, y0, -halfD,
            kx1, y0, halfD,
            kx0, y0, halfD,
            0, -1, 0,
            hex,
            directionalShade ? 0.64 : 1.0,
          );
        }
      }

      c = runEnd;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Downsamples a procedural CanvasTexture into crisp nearest-neighbor pixel art
 * (e.g. 32x32 or 48x48 logical pixels) while preserving RepeatWrapping & SRGB space.
 */
export function pixelateCanvasTexture(
  src: THREE.CanvasTexture,
  logicalSize = 32,
  posterizeLevels = 0,
): THREE.CanvasTexture {
  const img = src.image as HTMLCanvasElement | HTMLImageElement | undefined;
  if (!img) return src;
  const small = document.createElement('canvas');
  small.width = logicalSize;
  small.height = logicalSize;
  const sCtx = small.getContext('2d');
  if (!sCtx) return src;
  sCtx.imageSmoothingEnabled = false;
  sCtx.drawImage(img as CanvasImageSource, 0, 0, logicalSize, logicalSize);

  if (posterizeLevels >= 2) {
    const data = sCtx.getImageData(0, 0, logicalSize, logicalSize);
    const d = data.data;
    const step = 255 / (posterizeLevels - 1);
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 20) continue;
      d[i] = Math.round(Math.round(d[i] / step) * step);
      d[i + 1] = Math.round(Math.round(d[i + 1] / step) * step);
      d[i + 2] = Math.round(Math.round(d[i + 2] / step) * step);
    }
    sCtx.putImageData(data, 0, 0);
  }

  // Paint crisp pixelated pixels back onto the existing texture canvas & switch to NearestFilter
  const out = document.createElement('canvas');
  out.width = logicalSize;
  out.height = logicalSize;
  const oCtx = out.getContext('2d')!;
  oCtx.imageSmoothingEnabled = false;
  oCtx.drawImage(small, 0, 0);

  src.image = out;
  src.magFilter = THREE.NearestFilter;
  src.minFilter = THREE.NearestFilter;
  src.generateMipmaps = false;
  src.needsUpdate = true;
  return src;
}

/**
 * Forces crisp pixel-art NearestFilter sampling onto any existing CanvasTexture.
 */
export function makeTextureCrispPixel(tex: THREE.CanvasTexture): THREE.CanvasTexture {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Pre-authored Pixel-Art 3D Extruded Prop Library (Single-Draw-Call Voxels!)
// ---------------------------------------------------------------------------

const _propGeoCache = new Map<string, THREE.BufferGeometry>();

function cachedProp(
  key: string,
  grid: readonly string[],
  palette: Readonly<Record<string, string>>,
  opts: ExtrudedPixelOptions,
): THREE.BufferGeometry {
  let geo = _propGeoCache.get(key);
  if (!geo) {
    geo = buildExtrudedPixelGeometry(grid, palette, opts);
    _propGeoCache.set(key, geo);
  }
  return geo;
}

const BARREL_GRID = [
  '..oooooooo..',
  '.oiiiiiiiiio',
  'oowwWWwwWWoo',
  'owwWWwwWWwwo',
  'oiiiiiiiiio.',
  'owwWWwwWWwwo',
  'owwWWwwWWwwo',
  'oiiiiiiiiio.',
  'owwWWwwWWwwo',
  'oowwWWwwWWoo',
  '.oiiiiiiiiio',
  '..oooooooo..',
] as const;

const BARREL_PAL = {
  o: '#1a110c',
  w: '#734926',
  W: '#9c6638',
  i: '#3f444c',
};

const BUSH_GRID = [
  '....oooo....',
  '..oolLLloo..',
  '.olLLgGLLlo.',
  'olLggrrggLlo',
  'ogGgrrrgGgGo',
  'ogGgGggGgGgo',
  'oggGGrRggGgo',
  '.oggGggGggo.',
  '..oGGGGGGoo.',
  '...oooooo...',
] as const;

const BUSH_PAL_FRESH = {
  o: '#162413',
  l: '#52823a',
  L: '#6ea34b',
  g: '#355c2e',
  G: '#284522',
  r: '#ef4444',
  R: '#fb7185',
};

const BUSH_PAL_PICKED = {
  o: '#1a2415',
  l: '#4f6632',
  L: '#5d783b',
  g: '#3f5228',
  G: '#2f3d1d',
  r: '#3f5228',
  R: '#2f3d1d',
};

const SHROOM_GRID = [
  '....oooo....',
  '..oocCCcoo..',
  '.ocCwCCwCco.',
  'ocCCCCCCCcco',
  'ocCCwCCCCCco',
  '.oooSSSSooo.',
  '...oSsSSo...',
  '...oSsSSo...',
  '...oSSSSo...',
  '...oooooo...',
] as const;

const SHROOM_PAL_GLOW = {
  o: '#0c2733',
  c: '#0891b2',
  C: '#67e8f9',
  w: '#ecfeff',
  S: '#e7e5e4',
  s: '#a8a29e',
};

const SHROOM_PAL_DIM = {
  o: '#1e293b',
  c: '#334155',
  C: '#64748b',
  w: '#94a3b8',
  S: '#cbd5e1',
  s: '#94a3b8',
};

const TOADSTOOL_GRID = [
  '...oooooo...',
  '..orRRRRro..',
  '.orRwwRRwro.',
  'orRRRRRRRRro',
  'orRwRRRRwRro',
  '.oooSSSSooo.',
  '...oSsSSo...',
  '...oSSSSo...',
  '...oooooo...',
] as const;

const TOADSTOOL_PAL = {
  o: '#240f12',
  r: '#be123c',
  R: '#f43f5e',
  w: '#fffbeb',
  S: '#f5e6c8',
  s: '#d6c3a1',
};

const PUMPKIN_GRID = [
  '.....oo.....',
  '....oGgo....',
  '..oooOOooo..',
  '.oPppOOppPo.',
  'oPpPPooPPpPo',
  'oPpPPoPPPpPo',
  'oPpPPoPPPpPo',
  '.oPpPooPpPo.',
  '..oooooooo..',
] as const;

const PUMPKIN_PAL = {
  o: '#211108',
  G: '#4d7c0f',
  g: '#365314',
  O: '#fb923c',
  P: '#f97316',
  p: '#c2410c',
};

const APPLE_GRID = [
  '....oGo..',
  '...oGg...',
  '.ooRRRRo.',
  'oRrRWRRRo',
  'oRRRRRRRo',
  'oRrRRRRro',
  '.oRRrRro.',
  '..ooooo..',
] as const;

const APPLE_PAL = {
  o: '#1f0d0d',
  G: '#4ade80',
  g: '#15803d',
  R: '#dc2626',
  r: '#991b1b',
  W: '#fecaca',
};

const CRATE_GRID = [
  'oooooooooooo',
  'oWWWWWWWWWWo',
  'oWbbbbbbbbWo',
  'oWbBbbbbBbWo',
  'oWbbBbbBbbWo',
  'oWbbbBBbbbWo',
  'oWbbBbbBbbWo',
  'oWbBbbbbBbWo',
  'oWbbbbbbbbWo',
  'oWWWWWWWWWWo',
  'oooooooooooo',
] as const;

const CRATE_PAL = {
  o: '#1a110a',
  W: '#9c6638',
  w: '#734926',
  b: '#6e4728',
  B: '#b07842',
};

export function getExtrudedBarrelGeo(): THREE.BufferGeometry {
  return cachedProp('barrel', BARREL_GRID, BARREL_PAL, {pixelSize: 0.072, depth: 0.56});
}

export function getExtrudedBushGeo(fresh: boolean): THREE.BufferGeometry {
  return cachedProp(
    fresh ? 'bush-fresh' : 'bush-picked',
    BUSH_GRID,
    fresh ? BUSH_PAL_FRESH : BUSH_PAL_PICKED,
    {pixelSize: 0.11, depth: 0.66},
  );
}

export function getExtrudedShroomGeo(lit: boolean): THREE.BufferGeometry {
  return cachedProp(
    lit ? 'shroom-lit' : 'shroom-dim',
    SHROOM_GRID,
    lit ? SHROOM_PAL_GLOW : SHROOM_PAL_DIM,
    {pixelSize: 0.068, depth: 0.28},
  );
}

export function getExtrudedToadstoolGeo(): THREE.BufferGeometry {
  return cachedProp('toadstool', TOADSTOOL_GRID, TOADSTOOL_PAL, {pixelSize: 0.09, depth: 0.38});
}

export function getExtrudedPumpkinGeo(): THREE.BufferGeometry {
  return cachedProp('pumpkin', PUMPKIN_GRID, PUMPKIN_PAL, {pixelSize: 0.078, depth: 0.52});
}

export function getExtrudedAppleGeo(): THREE.BufferGeometry {
  return cachedProp('apple', APPLE_GRID, APPLE_PAL, {pixelSize: 0.036, depth: 0.18});
}

export function getExtrudedCrateGeo(): THREE.BufferGeometry {
  return cachedProp('crate', CRATE_GRID, CRATE_PAL, {pixelSize: 0.065, depth: 0.62});
}

// ---------------------------------------------------------------------------
// Landmark & Structure Extruded 3D Pixel-Art Models
// ---------------------------------------------------------------------------

const WAYSTONE_PEDESTAL_GRID = [
  '....oooooo....',
  '...oSSSSSSo...',
  '..oSssssssSo..',
  '..oSsCCCCsSo..',
  '..oSssssssSo..',
  '...oSsCCsSo...',
  '...oSssssSo...',
  '...oSsCCsSo...',
  '...oSssssSo...',
  '..oSSssssSSo..',
  '..oSsCCCCsSo..',
  '.oSSssssssSSo.',
  '.oSssssssssSo.',
  'oSSssSSSSssSSo',
  'oooooooooooooo',
] as const;

const WAYSTONE_PED_PAL = {
  o: '#18141c',
  S: '#71717a',
  s: '#47454f',
  C: '#67e8f9',
};

const WAYSTONE_PED_DIM_PAL = {
  o: '#18141c',
  S: '#64748b',
  s: '#3f3f46',
  C: '#475569',
};

const WAYSTONE_CRYSTAL_GRID = [
  '...oo...',
  '..oCCo..',
  '.oCwCCo.',
  'oCwCCcCo',
  'oCCCCCCo',
  '.oCCccCo',
  '..oCco..',
  '...oo...',
] as const;

const CHEST_BASE_GRID = [
  'oooooooooooooo',
  'oGGGGGGGGGGGGo',
  'oGwwWWwwWWwwGo',
  'oGwwWWwwWWwwGo',
  'oGwwWGGGWwwWGo',
  'oGwwWGLGWwwWGo',
  'oGwwWGGGWwwWGo',
  'oGwwWWwwWWwwGo',
  'oGGGGGGGGGGGGo',
  'oooooooooooooo',
] as const;

const CHEST_LID_GRID = [
  '..oooooooooo..',
  '.oGGGGGGGGGGo.',
  'oGwwWWwwWWwwGo',
  'oGwwWGGGWwwWGo',
  'oGGGGGGGGGGGGo',
  'oooooooooooooo',
] as const;

const CHEST_PAL = {
  o: '#1a1008',
  w: '#6e4423',
  W: '#8c5a30',
  G: '#d4a035',
  L: '#fef08a',
};

const STABLE_CREST_GRID = [
  '...oooooooo...',
  '..oGGGGGGGGo..',
  '.oGGwwGGwwGGo.',
  'oGGw.oGG..wGGo',
  'oGGw.oGG..wGGo',
  'oGGw..oo..wGGo',
  '.oGGwwwwwwGGo.',
  '..oGGGGGGGGo..',
  '...oooooooo...',
] as const;

const STABLE_CREST_PAL = {
  o: '#22140c',
  G: '#f5bd5c',
  w: '#734926',
};

const LANTERN_GRID = [
  '..oooo..',
  '.oiiiiio',
  'oiiGGiio',
  'oiGYYGio',
  'oiGYYGio',
  'oiiGGiio',
  '.oiiiiio',
  '..oooo..',
] as const;

const LANTERN_PAL = {
  o: '#18181b',
  i: '#3f3f46',
  G: '#fbbf24',
  Y: '#fef9c3',
};

const COTTAGE_GABLE_GRID = [
  '.......oo.......',
  '......oRRoo.....',
  '....ooRRRRRoo...',
  '..ooRRRRRRRRRoo.',
  '.oRRPPPPPPPPPRRo',
  'oRRPPwwwwwwPPPRo',
  'oRPPwPPYYPPwPPRo',
  'oRPPwPPYYPPwPPRo',
  'oRPPwwwwwwwwPPRo',
  'oooooooooooooooo',
] as const;

const COTTAGE_GABLE_PAL = {
  o: '#1c120d',
  R: '#8c331e',
  P: '#e6d3b3',
  w: '#5a3a22',
  Y: '#fde047',
};

const CHECKER_BANNER_GRID = [
  'oooooooooooooooooooooooo',
  'oWWBWWBWWBWWBWWBWWBWWBWo',
  'oBWWBWWBWWBWWBWWBWWBWWBo',
  'oWWBWWBWWBWWBWWBWWBWWBWo',
  'oooooooooooooooooooooooo',
] as const;

const CHECKER_BANNER_PAL = {
  o: '#1f2937',
  W: '#f8fafc',
  B: '#0f172a',
};

const VOXEL_HAT_GRID = [
  '...oo...',
  '..oHHo..',
  '..oHho..',
  '.oHHHHo.',
  '.oHHHho.',
  'oHHHHHHo',
  'oWWWWWwo',
  'oooooooo',
] as const;

const VOXEL_HAT_PAL = {
  o: '#1c0f0e',
  H: '#ffffff',
  h: '#e2e8f0',
  W: '#f8fafc',
  w: '#cbd5e1',
};

export function getExtrudedWaystonePedestalGeo(lit: boolean): THREE.BufferGeometry {
  return cachedProp(
    lit ? 'ws-ped-lit' : 'ws-ped-dim',
    WAYSTONE_PEDESTAL_GRID,
    lit ? WAYSTONE_PED_PAL : WAYSTONE_PED_DIM_PAL,
    {pixelSize: 0.115, depth: 0.92},
  );
}

export function getExtrudedWaystoneCrystalGeo(): THREE.BufferGeometry {
  return cachedProp(
    'ws-crystal',
    WAYSTONE_CRYSTAL_GRID,
    {o: '#0c2733', C: '#ffffff', c: '#bae6fd', w: '#f0f9ff'},
    {pixelSize: 0.088, depth: 0.28, groundAtZero: false},
  );
}

export function getExtrudedChestBaseGeo(): THREE.BufferGeometry {
  return cachedProp('chest-base', CHEST_BASE_GRID, CHEST_PAL, {pixelSize: 0.068, depth: 0.62});
}

export function getExtrudedChestLidGeo(): THREE.BufferGeometry {
  return cachedProp('chest-lid', CHEST_LID_GRID, CHEST_PAL, {pixelSize: 0.068, depth: 0.64});
}

export function getExtrudedStableCrestGeo(): THREE.BufferGeometry {
  return cachedProp('stable-crest', STABLE_CREST_GRID, STABLE_CREST_PAL, {
    pixelSize: 0.088,
    depth: 0.18,
  });
}

export function getExtrudedLanternGeo(): THREE.BufferGeometry {
  return cachedProp('lantern', LANTERN_GRID, LANTERN_PAL, {
    pixelSize: 0.055,
    depth: 0.28,
    groundAtZero: false,
  });
}

export function getExtrudedCottageGableGeo(): THREE.BufferGeometry {
  return cachedProp('cottage-gable', COTTAGE_GABLE_GRID, COTTAGE_GABLE_PAL, {
    pixelSize: 0.34,
    depth: 0.48,
  });
}

export function getExtrudedCheckerBannerGeo(): THREE.BufferGeometry {
  return cachedProp('checker-banner', CHECKER_BANNER_GRID, CHECKER_BANNER_PAL, {
    pixelSize: 0.46,
    depth: 0.42,
    groundAtZero: false,
  });
}

export function getExtrudedVoxelHatGeo(): THREE.BufferGeometry {
  return cachedProp('voxel-hat', VOXEL_HAT_GRID, VOXEL_HAT_PAL, {
    pixelSize: 0.095,
    depth: 0.32,
    groundAtZero: false,
  });
}

const ACORN_KETTLE_GRID = [
  '.....oooo.....',
  '...ooBBBBoo...',
  '..oBbbBBbbBo..',
  '.oBbbbbbbbbBo.',
  '.ooooGGGGoooo.',
  'ooGGgGGGGgGGoo',
  'oGGgGYYYYGgGGo',
  'oGGGGYYYYGGGGo',
  'oGGgGGGGGGgGGo',
  '.oGGgGGGGgGGo.',
  '..oooooooooo..',
] as const;

const ACORN_KETTLE_PAL = {
  o: '#22130a',
  B: '#7c431f',
  b: '#5c2e12',
  G: '#f59e0b',
  g: '#d97706',
  Y: '#fef08a',
};

const MINI_FLAG_GRID = [
  'oFFFFFFFo',
  'oFYYYYYFo',
  'oFFFFFFo.',
  'oFFFFo...',
  'oFFo.....',
  'o........',
  'o........',
  'o........',
  'o........',
  'o........',
] as const;

const MINI_FLAG_PAL = {
  o: '#422006',
  F: '#ffffff',
  Y: '#fef08a',
};

export function getExtrudedAcornKettleGeo(): THREE.BufferGeometry {
  return cachedProp('acorn-kettle', ACORN_KETTLE_GRID, ACORN_KETTLE_PAL, {
    pixelSize: 0.068,
    depth: 0.44,
    groundAtZero: true,
  });
}

export function getExtrudedMiniFlagGeo(): THREE.BufferGeometry {
  return cachedProp('mini-flag', MINI_FLAG_GRID, MINI_FLAG_PAL, {
    pixelSize: 0.055,
    depth: 0.08,
    groundAtZero: true,
  });
}

let cachedVoxelMat: THREE.MeshStandardMaterial | null = null;
/** Shared matte/crisp material for all vertex-colored extruded 3D pixel props! */
export function getSharedPixelVoxelMaterial(): THREE.MeshStandardMaterial {
  if (!cachedVoxelMat) {
    cachedVoxelMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.04,
    });
  }
  return cachedVoxelMat;
}

let cachedGlowVoxelMat: THREE.MeshStandardMaterial | null = null;
/** Shared gently glowing material for luminous extruded 3D pixel props (glow shrooms/runes). */
export function getSharedGlowPixelVoxelMaterial(): THREE.MeshStandardMaterial {
  if (!cachedGlowVoxelMat) {
    cachedGlowVoxelMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      emissive: '#38bdf8',
      emissiveIntensity: 0.48,
      roughness: 0.42,
      metalness: 0.06,
    });
  }
  return cachedGlowVoxelMat;
}

// ---------------------------------------------------------------------------
// Extruded 3D Pixel Sprite Depth Backing Helper
// ---------------------------------------------------------------------------

/** Returns crisp pixel-art back-slice offsets giving any HD-2D billboard real 3D thickness! */
export const PIXEL_EXTRUDE_OFFSETS = [-0.07, -0.045, -0.02] as const;
