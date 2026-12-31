import * as THREE from 'three';

/**
 * Dynamic Point-Light & Strictly Emitter-Locked Optical Lens Flare Gatherer
 *
 * Zero-allocation frame gatherer tracking up to:
 * - 32 dynamic point lights (packed vec4 xyz=pos, w=radius & rgb=col, w=intensity)
 * - 24 static village braziers & Glass Cell hearths with 3-wave harmonic flame flicker
 * - 10 screen-space projected cinema lens flares locked 1:1 to REAL 3D light emitters
 *   (NEVER floating randomly when off-camera!)
 * - 5 distinct optical flare archetypes & bokeh shapes:
 *     0 = Warm Solar / Amber Hearth (hexagonal bokeh + 6-point warm starburst)
 *     1 = Anamorphic Cyan / Glass Cell (soft circular orb bokeh + long cyan horizontal streak)
 *     2 = Aurora Prismatic Star (4-point diamond star + iridescent spectral rings)
 *     3 = Pastel Pentagon / Cozy Lantern (soft pentagonal bokeh + rose/lavender/gold tint)
 *     4 = Electric Arc Needle (crisp cross-needle flash + micro-cyan bokeh)
 */

export const MAX_POINT_LIGHTS = 32;
export const MAX_STATIC_TORCHES = 24;
export const MAX_ACTIVE_FLARES = 10;

export const FLARE_STYLE_SOLAR = 0;
export const FLARE_STYLE_CYAN_ANAMORPHIC = 1;
export const FLARE_STYLE_AURORA_STAR = 2;
export const FLARE_STYLE_PASTEL_PENTAGON = 3;
export const FLARE_STYLE_ELECTRIC_CROSS = 4;

const LIGHT_UBO_FLOATS = MAX_POINT_LIGHTS * 4;
const FLARE_UBO_FLOATS = MAX_ACTIVE_FLARES * 4;

export interface StaticTorch {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  baseIntensity: number;
  radius: number;
  seed: number;
  isCyan: boolean;
}

export interface ExtraFlareEmitter {
  x: number;
  y: number;
  z: number;
  r: number;
  g: number;
  b: number;
  intensity: number;
  stretch: number;
  style: number;
  maxDist: number;
}

export interface FrameLightGatherInput {
  dt: number;
  camera: THREE.Camera;
  playerX: number;
  playerY: number;
  playerZ: number;
  dawnbreakerActive: boolean;
  furyActive: boolean;
  busterChargeLv: 0 | 1 | 2;
  shieldActive: boolean;
  gliding: boolean;
  boostActive: boolean;
  stokeBoost: number;
  warpActive: boolean;
  warpElapsed: number;
  warpX: number;
  warpY: number;
  warpZ: number;
  /** Optional pooled lightning arcs (SoA arrays from DraftTechEngine). */
  arcActive?: Uint8Array;
  arcX0?: Float32Array;
  arcZ0?: Float32Array;
  arcX1?: Float32Array;
  arcZ1?: Float32Array;
  /** Optional Blaster Arsenal shot pool (SoA arrays from BlasterArsenal). */
  shotActive?: Uint8Array;
  shotX?: Float32Array;
  shotY?: Float32Array;
  shotZ?: Float32Array;
  shotRadius?: Float32Array;
  shotElem?: Uint8Array;
  /** Optional active world boss/combat surge light. */
  surgeActive?: boolean;
  surgeX?: number;
  surgeY?: number;
  surgeZ?: number;
  surgeR?: number;
  surgeG?: number;
  surgeB?: number;
  surgeIntensity?: number;
  /** Optional static 3D glowing landmarks (Waystones, Redwood Lantern, Tea Kettle, Beacon). */
  extraEmitters?: readonly ExtraFlareEmitter[];
}

export interface DynamicLightingState {
  clockSec: number;
  exposure: number;
  wetness: number;
  activeLightCount: number;
  activeFlareCount: number;
  gpuLightPosRad: Float32Array;
  gpuLightColInt: Float32Array;
  /** Packed vec4[10]: (uvX, uvY, weight, anamorphicStretch) */
  gpuFlareScreen: Float32Array;
  /** Packed vec4[10]: (r, g, b, haloRadius) */
  gpuFlareColor: Float32Array;
  /** Per-flare optical style id (0..4) controlling bokeh & starburst shape! */
  gpuFlareStyle: Float32Array;
  staticTorches: StaticTorch[];
}

const _projTmp = new THREE.Vector3();
const _torchRankIdx = new Int32Array(MAX_STATIC_TORCHES);
const _torchRankDistSq = new Float32Array(MAX_STATIC_TORCHES);

function clampNum(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Smooth 3-wave harmonic flame flicker (0.76 .. 1.24). */
export function flameFlicker(clockSec: number, seed: number): number {
  const w1 = Math.sin(clockSec * 10.6 + seed) * 0.09;
  const w2 = Math.sin(clockSec * 21.3 + seed * 1.7) * 0.05;
  const w3 = Math.cos(clockSec * 4.7 - seed * 0.8) * 0.05;
  return clampNum(1.0 + w1 + w2 + w3, 0.76, 1.24);
}

/** Shared singleton state read by MultiLensFlare, DynamicLightPool & SunLight. Zero GC. */
export const lightingEngineState: DynamicLightingState = {
  clockSec: 0,
  exposure: 1.0,
  wetness: 0.45,
  activeLightCount: 0,
  activeFlareCount: 0,
  gpuLightPosRad: new Float32Array(LIGHT_UBO_FLOATS),
  gpuLightColInt: new Float32Array(LIGHT_UBO_FLOATS),
  gpuFlareScreen: new Float32Array(FLARE_UBO_FLOATS),
  gpuFlareColor: new Float32Array(FLARE_UBO_FLOATS),
  gpuFlareStyle: new Float32Array(MAX_ACTIVE_FLARES),
  staticTorches: [],
};

/** Seeds static village braziers & Glass Cell hearth lights (capped at MAX_STATIC_TORCHES). */
export function seedStaticTorches(
  positions: readonly {x: number; y: number; z: number}[],
  cyanCount = 4,
): void {
  const list = lightingEngineState.staticTorches;
  list.length = 0;
  const n = Math.min(MAX_STATIC_TORCHES, positions.length);
  for (let i = 0; i < n; i++) {
    const p = positions[i];
    const isCyan = i < cyanCount;
    list.push({
      x: p.x,
      y: p.y + 1.35,
      z: p.z,
      r: isCyan ? 0.24 : 1.0,
      g: isCyan ? 0.88 : 0.62,
      b: isCyan ? 1.0 : 0.26,
      baseIntensity: isCyan ? 1.9 : 1.7,
      radius: isCyan ? 8.5 : 7.0,
      seed: i * 2.39996,
      isCyan,
    });
  }
}

/** Strictly projects a real 3D light-emitting object into screen UV — drops completely if offscreen! */
function tryProjectFlare(
  wx: number,
  wy: number,
  wz: number,
  r: number,
  g: number,
  b: number,
  intensity: number,
  stretch: number,
  style: number,
  camera: THREE.Camera,
  maxWeight = 1.45,
): void {
  const st = lightingEngineState;
  if (st.activeFlareCount >= MAX_ACTIVE_FLARES) return;

  _projTmp.set(wx, wy, wz).project(camera);
  // Strict frustum check: reject behind-camera or out-of-frame emitters so NO phantom flares appear!
  if (_projTmp.z < -1.0 || _projTmp.z > 1.0) return;

  const ndcX = _projTmp.x;
  const ndcY = _projTmp.y;
  if (Math.abs(ndcX) > 1.04 || Math.abs(ndcY) > 1.04) return;

  const uvX = ndcX * 0.5 + 0.5;
  const uvY = ndcY * 0.5 + 0.5;
  // Smooth fade to zero right at the viewport edges
  const edgeFadeX = clampNum((1.04 - Math.abs(ndcX)) * 5.0, 0.0, 1.0);
  const edgeFadeY = clampNum((1.04 - Math.abs(ndcY)) * 5.0, 0.0, 1.0);
  const eX = edgeFadeX * edgeFadeX * (3.0 - 2.0 * edgeFadeX);
  const eY = edgeFadeY * edgeFadeY * (3.0 - 2.0 * edgeFadeY);
  const weight = clampNum(intensity * 0.34, 0.0, maxWeight) * eX * eY;
  if (weight <= 0.03) return;

  const idx = st.activeFlareCount;
  const base = idx * 4;
  st.gpuFlareScreen[base] = uvX;
  st.gpuFlareScreen[base + 1] = uvY;
  st.gpuFlareScreen[base + 2] = weight;
  st.gpuFlareScreen[base + 3] = stretch;

  st.gpuFlareColor[base] = r;
  st.gpuFlareColor[base + 1] = g;
  st.gpuFlareColor[base + 2] = b;
  st.gpuFlareColor[base + 3] = clampNum(0.11 + intensity * 0.042, 0.1, 0.34);
  st.gpuFlareStyle[idx] = style;
  st.activeFlareCount += 1;
}

function pushPointLight(
  wx: number,
  wy: number,
  wz: number,
  radius: number,
  r: number,
  g: number,
  b: number,
  intensity: number,
  emitsFlare: boolean,
  stretch: number,
  style: number,
  camera: THREE.Camera,
  maxWeight = 1.45,
): void {
  const st = lightingEngineState;
  if (st.activeLightCount < MAX_POINT_LIGHTS) {
    const base = st.activeLightCount * 4;
    st.gpuLightPosRad[base] = wx;
    st.gpuLightPosRad[base + 1] = wy;
    st.gpuLightPosRad[base + 2] = wz;
    st.gpuLightPosRad[base + 3] = Math.max(0.25, radius);

    st.gpuLightColInt[base] = r;
    st.gpuLightColInt[base + 1] = g;
    st.gpuLightColInt[base + 2] = b;
    st.gpuLightColInt[base + 3] = intensity;
    st.activeLightCount += 1;
  }

  if (emitsFlare && st.activeFlareCount < MAX_ACTIVE_FLARES) {
    tryProjectFlare(wx, wy, wz, r, g, b, intensity, stretch, style, camera, maxWeight);
  }
}

/**
 * Gathers all live dynamic point lights & strictly object-locked varied lens flares.
 */
export function gatherFrameLights(input: FrameLightGatherInput): void {
  const st = lightingEngineState;
  st.clockSec += input.dt;
  st.activeLightCount = 0;
  st.activeFlareCount = 0;

  const {camera, playerX: px, playerY: py, playerZ: pz} = input;

  // 1. STARLIGHT WARP CENTER POINT LIGHT (Dedicated cross-flare renders in MultiLensFlare)
  if (input.warpActive && input.warpElapsed >= 1.16) {
    const ep = input.warpElapsed - 1.16;
    const rise = clampNum(ep / 0.14, 0.0, 1.0);
    const fade = clampNum(1.0 - Math.max(0, ep - 0.12) / 0.68, 0.0, 1.0);
    const wp = rise * fade * fade;
    pushPointLight(
      input.warpX,
      input.warpY,
      input.warpZ,
      30.0,
      1.0,
      0.93,
      0.86,
      6.4 * wp,
      false,
      3.8,
      FLARE_STYLE_AURORA_STAR,
      camera,
      2.2,
    );
  }

  // 2. HERO ABILITIES (Dawnbreaker = Aurora Star, Sunbeam Rush = Pastel Pentagon, Charged = Cyan Anamorphic)
  if (input.dawnbreakerActive) {
    pushPointLight(px, py + 1.45, pz, 14.0, 1.0, 0.84, 0.42, 4.2, true, 2.8, FLARE_STYLE_AURORA_STAR, camera, 1.65);
  } else if (input.furyActive) {
    const pulse = 0.9 + 0.1 * Math.sin(st.clockSec * 7.5);
    pushPointLight(px, py + 1.3, pz, 10.0, 1.0, 0.72, 0.46, 2.5 * pulse, true, 2.0, FLARE_STYLE_PASTEL_PENTAGON, camera, 1.25);
  } else if (input.busterChargeLv >= 1 || input.shieldActive || input.boostActive) {
    const isMax = input.busterChargeLv === 2 || input.boostActive;
    pushPointLight(
      px,
      py + 1.15,
      pz,
      8.5,
      isMax ? 1.0 : 0.3,
      isMax ? 0.9 : 0.88,
      isMax ? 0.42 : 1.0,
      isMax ? 3.0 : 2.0,
      true,
      isMax ? 2.5 : 1.85,
      isMax ? FLARE_STYLE_AURORA_STAR : FLARE_STYLE_CYAN_ANAMORPHIC,
      camera,
      1.35,
    );
  } else {
    pushPointLight(px, py + 1.25, pz, 5.2, 0.88, 0.78, 0.68, 0.9, false, 1.0, FLARE_STYLE_SOLAR, camera);
  }

  // 3. ACTIVE COMBAT / WAYSTONE / GATE SURGE
  if (input.surgeActive && (input.surgeIntensity ?? 0) > 2.5) {
    const sNorm = clampNum((input.surgeIntensity ?? 0) / 13.0, 0.65, 3.2);
    pushPointLight(
      input.surgeX ?? px,
      input.surgeY ?? py + 1.4,
      input.surgeZ ?? pz,
      16.0,
      input.surgeR ?? 1.0,
      input.surgeG ?? 0.86,
      input.surgeB ?? 0.5,
      sNorm,
      true,
      2.2,
      FLARE_STYLE_AURORA_STAR,
      camera,
      1.45,
    );
  }

  // 4. TRANSIENT CHAIN-LIGHTNING VOLTAGE ARCS (Electric Cross-Needle Cyan Flares!)
  if (input.arcActive && input.arcX0 && input.arcZ0 && input.arcX1 && input.arcZ1) {
    for (let i = 0; i < input.arcActive.length && st.activeLightCount < MAX_POINT_LIGHTS; i++) {
      if (input.arcActive[i] === 0) continue;
      const mx = (input.arcX0[i] + input.arcX1[i]) * 0.5;
      const mz = (input.arcZ0[i] + input.arcZ1[i]) * 0.5;
      pushPointLight(mx, py + 1.15, mz, 6.4, 0.38, 0.95, 1.0, 2.9, true, 2.4, FLARE_STYLE_ELECTRIC_CROSS, camera, 1.25);
    }
  }

  // 5. CHARGED BLASTER SHOTS (Traveling varied-color flares attached directly to projectiles!)
  if (
    input.shotActive &&
    input.shotX &&
    input.shotY &&
    input.shotZ &&
    input.shotRadius &&
    input.shotElem
  ) {
    for (let i = 0; i < input.shotActive.length && st.activeLightCount < MAX_POINT_LIGHTS; i++) {
      if (input.shotActive[i] === 0 || input.shotRadius[i] < 0.38) continue;
      const el = input.shotElem[i];
      pushPointLight(
        input.shotX[i],
        input.shotY[i],
        input.shotZ[i],
        4.8,
        el === 1 ? 0.92 : el === 2 ? 0.36 : 0.32,
        el === 1 ? 0.48 : el === 2 ? 0.96 : 0.92,
        el === 1 ? 1.0 : el === 2 ? 0.56 : 1.0,
        2.15,
        true,
        el === 1 ? 1.9 : 1.65,
        el === 1 ? FLARE_STYLE_PASTEL_PENTAGON : el === 2 ? FLARE_STYLE_AURORA_STAR : FLARE_STYLE_ELECTRIC_CROSS,
        camera,
        0.92,
      );
    }
  }

  // 6. REAL 3D LANDMARK EMITTERS (Waystones, Redwood Lantern, Acorn Tea Kettle, Beacon, Mushrooms)
  if (input.extraEmitters) {
    for (let i = 0; i < input.extraEmitters.length && st.activeFlareCount < MAX_ACTIVE_FLARES; i++) {
      const em = input.extraEmitters[i];
      const d = Math.hypot(em.x - px, em.z - pz);
      if (d > em.maxDist) continue;
      const att = clampNum(1.0 - d / em.maxDist, 0.15, 1.0);
      const flick = 0.88 + 0.12 * Math.sin(st.clockSec * 3.1 + i * 2.1);
      tryProjectFlare(
        em.x,
        em.y,
        em.z,
        em.r,
        em.g,
        em.b,
        em.intensity * att * flick,
        em.stretch,
        em.style,
        camera,
        1.1,
      );
    }
  }

  // 7. NEAREST-FIRST STATIC VILLAGE BRAZIERS & GLASS CELL HEARTHS
  const boost = 1.0 + Math.min(1.4, input.stokeBoost * 0.55);
  const torches = st.staticTorches;
  const tCount = torches.length;
  let rankedLen = 0;
  for (let i = 0; i < tCount; i++) {
    const tr = torches[i];
    const dx = tr.x - px;
    const dz = tr.z - pz;
    const dSq = dx * dx + dz * dz;
    if (dSq > 32 * 32) continue;
    let pos = rankedLen;
    while (pos > 0 && dSq < _torchRankDistSq[pos - 1]) {
      _torchRankIdx[pos] = _torchRankIdx[pos - 1];
      _torchRankDistSq[pos] = _torchRankDistSq[pos - 1];
      pos--;
    }
    _torchRankIdx[pos] = i;
    _torchRankDistSq[pos] = dSq;
    rankedLen++;
  }

  for (let r = 0; r < rankedLen && st.activeLightCount < MAX_POINT_LIGHTS; r++) {
    const tr = torches[_torchRankIdx[r]];
    const dist = Math.sqrt(_torchRankDistSq[r]);
    const flick = flameFlicker(st.clockSec, tr.seed);
    const distFade = clampNum(1.0 - dist / 24.0, 0.18, 1.0);
    const emitFlare = st.activeFlareCount < MAX_ACTIVE_FLARES && dist < 21.0;
    pushPointLight(
      tr.x,
      tr.y,
      tr.z,
      tr.radius * flick,
      tr.r,
      tr.g,
      tr.b,
      tr.baseIntensity * flick * (tr.isCyan ? boost : 1.0) * (0.48 + distFade * 0.65),
      emitFlare,
      tr.isCyan ? 2.15 : 1.25,
      tr.isCyan ? FLARE_STYLE_CYAN_ANAMORPHIC : FLARE_STYLE_SOLAR,
      camera,
      0.85,
    );
  }

  const bigFlash =
    input.dawnbreakerActive || (input.warpActive && input.warpElapsed >= 1.16);
  const targetExposure = bigFlash ? 0.88 : input.furyActive ? 0.95 : 1.0;
  st.exposure += (targetExposure - st.exposure) * Math.min(1.0, input.dt * 5.8);
}
