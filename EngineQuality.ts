import * as THREE from 'three';
import {getGroundHeight} from './worldCollision';

/**
 * Flagship Engine Quality, LOD, Reactive Shockwave Bus, Slope Solver & Spatial 3D Audio
 *
 * Pure zero-allocation runtime utilities shared by R3F `useFrame`, shaders,
 * physics actors, and audio triggers without causing React re-renders.
 */

export type GraphicsQuality = 'low' | 'balanced' | 'high' | 'ultra';

export const QUALITY_ORDER: readonly GraphicsQuality[] = ['low', 'balanced', 'high', 'ultra'];

export interface QualityPresetSpec {
  readonly id: GraphicsQuality;
  readonly label: string;
  readonly shadowSize: number;
  readonly dprMin: number;
  readonly dprMax: number;
  readonly multisampling: number;
  readonly useBloom: boolean;
  readonly useTiltShift: boolean;
  readonly useAuroraRibbons: boolean;
  readonly grassRatio: number;
  readonly scatterLodDist: number;
  readonly dustScale: number;
}

export const QUALITY_PRESETS: Readonly<Record<GraphicsQuality, QualityPresetSpec>> = {
  low: {
    id: 'low',
    label: 'Low',
    shadowSize: 512,
    dprMin: 0.72,
    dprMax: 0.9,
    multisampling: 0,
    useBloom: false,
    useTiltShift: false,
    useAuroraRibbons: false,
    grassRatio: 0.42,
    scatterLodDist: 85,
    dustScale: 0.45,
  },
  balanced: {
    id: 'balanced',
    label: 'Balanced',
    shadowSize: 1024,
    dprMin: 0.85,
    dprMax: 1.15,
    multisampling: 0,
    useBloom: true,
    useTiltShift: true,
    useAuroraRibbons: true,
    grassRatio: 0.72,
    scatterLodDist: 140,
    dustScale: 0.75,
  },
  high: {
    id: 'high',
    label: 'High',
    shadowSize: 2048,
    dprMin: 1.0,
    dprMax: 1.35,
    multisampling: 2,
    useBloom: true,
    useTiltShift: true,
    useAuroraRibbons: true,
    grassRatio: 1.0,
    scatterLodDist: 210,
    dustScale: 1.0,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra',
    shadowSize: 2048,
    dprMin: 1.0,
    dprMax: 1.75,
    multisampling: 4,
    useBloom: true,
    useTiltShift: true,
    useAuroraRibbons: true,
    grassRatio: 1.0,
    scatterLodDist: 290,
    dustScale: 1.0,
  },
};

export const worldQualityState = {
  preset: 'high' as GraphicsQuality,
  /** Adaptive dynamic DPR scale updated gently inside R3F (`0.72..1.75`). */
  adaptiveDpr: 1.0,
  /** EMA-smoothed frame delta in seconds for stutter-free adaptive resolution. */
  emaFrameMs: 16.6,
};

export function setEngineQualityPreset(preset: GraphicsQuality): void {
  worldQualityState.preset = preset;
  const spec = QUALITY_PRESETS[preset];
  worldQualityState.adaptiveDpr = Math.min(spec.dprMax, Math.max(spec.dprMin, worldQualityState.adaptiveDpr));
}

/**
 * Picks a fast, sharp starting graphics preset based on device capability so
 * mobile and low-core laptops boot swiftly without compiling heavy MSAA/2K shadows.
 */
export function detectDefaultQualityPreset(): GraphicsQuality {
  if (typeof window === 'undefined') return 'balanced';
  try {
    const narrow = window.innerWidth <= 900;
    const coarse =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
    const cores =
      typeof navigator !== 'undefined' ? navigator.hardwareConcurrency || 4 : 4;
    if (coarse || narrow || cores <= 4) return 'balanced';
    return 'high';
  } catch {
    return 'balanced';
  }
}

// ---------------------------------------------------------------------------
// Reactive Foliage Shockwave Bus (Up to 4 simultaneous expanding ring waves!)
// ---------------------------------------------------------------------------

export const MAX_SHOCKWAVES = 4;

interface ShockwaveSlot {
  active: boolean;
  x: number;
  z: number;
  radius: number;
  maxRadius: number;
  speed: number;
  strength: number;
}

const shockSlots: ShockwaveSlot[] = Array.from({length: MAX_SHOCKWAVES}, () => ({
  active: false,
  x: 0,
  z: 0,
  radius: 0,
  maxRadius: 12,
  speed: 18,
  strength: 0,
}));

let shockCursor = 0;

/** Shared shader uniform array (`vec4(x, z, currentRadius, strength)`) read by `applyWorldRimLight`! */
export const sharedShockwaveUniform = {
  value: Array.from({length: MAX_SHOCKWAVES}, () => new THREE.Vector4(0, 0, -100, 0)),
};

/** Fires an expanding physical shockwave rippling through grass & tree canopies! */
export function triggerWorldShockwave(
  x: number,
  z: number,
  maxRadius = 12,
  strength = 1.1,
  speed = 18,
): void {
  const s = shockSlots[shockCursor];
  shockCursor = (shockCursor + 1) % MAX_SHOCKWAVES;
  s.active = true;
  s.x = x;
  s.z = z;
  s.radius = 0.6;
  s.maxRadius = maxRadius;
  s.speed = speed;
  s.strength = Math.min(2.0, Math.max(0.15, strength));
}

/** Advances all active ground shockwaves once per frame (zero GC allocations). */
export function stepWorldShockwaves(dt: number): void {
  for (let i = 0; i < MAX_SHOCKWAVES; i++) {
    const s = shockSlots[i];
    const u = sharedShockwaveUniform.value[i];
    if (!s.active) {
      u.set(0, 0, -100, 0);
      continue;
    }
    s.radius += s.speed * dt;
    if (s.radius >= s.maxRadius) {
      s.active = false;
      u.set(0, 0, -100, 0);
    } else {
      const fade = 1 - s.radius / s.maxRadius;
      u.set(s.x, s.z, s.radius, s.strength * fade * fade);
    }
  }
}

// ---------------------------------------------------------------------------
// Terrain Slope Pitch / Roll Solver (for mounts, gnome carts & rolling props)
// ---------------------------------------------------------------------------

export interface SlopeAngles {
  pitch: number;
  roll: number;
}

const _slopeOut: SlopeAngles = {pitch: 0, roll: 0};

/**
 * Computes pitch & roll angles so any entity facing `rotY` (`-Z` forward)
 * hugs the real heightfield gradient cleanly across hills, ramps & terraces!
 */
export function sampleGroundSlope(
  x: number,
  z: number,
  rotY: number,
  sampleDist = 0.85,
  out: SlopeAngles = _slopeOut,
): SlopeAngles {
  const fwdX = -Math.sin(rotY);
  const fwdZ = -Math.cos(rotY);
  const rightX = Math.cos(rotY);
  const rightZ = -Math.sin(rotY);

  const hF = getGroundHeight(x + fwdX * sampleDist, z + fwdZ * sampleDist);
  const hB = getGroundHeight(x - fwdX * sampleDist, z - fwdZ * sampleDist);
  const hR = getGroundHeight(x + rightX * sampleDist, z + rightZ * sampleDist);
  const hL = getGroundHeight(x - rightX * sampleDist, z - rightZ * sampleDist);

  const span = Math.max(0.2, sampleDist * 2);
  // Three.js +X rotation pitches nose down; positive climb (+hF > hB) pitches nose up (-rx)
  out.pitch = THREE.MathUtils.clamp(-Math.atan2(hF - hB, span), -0.42, 0.42);
  out.roll = THREE.MathUtils.clamp(Math.atan2(hR - hL, span), -0.36, 0.36);
  return out;
}

// ---------------------------------------------------------------------------
// Spatial Stereo 3D Audio Helper (camera-relative pan + distance roll-off!)
// ---------------------------------------------------------------------------

const _camRight = new THREE.Vector3(1, 0, 0);
const _toSrc = new THREE.Vector3();

/** Computes normalized stereo pan (`-1..+1`) & distance attenuation (`0..1`) relative to camera. */
export function computeSpatialPanGain(
  srcX: number,
  srcZ: number,
  camera: THREE.Camera,
  maxDist = 36,
): {pan: number; gain: number} {
  _camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
  _camRight.y = 0;
  if (_camRight.lengthSq() > 0.0001) _camRight.normalize();
  _toSrc.set(srcX - camera.position.x, 0, srcZ - camera.position.z);
  const dist = _toSrc.length();
  if (dist >= maxDist) return {pan: 0, gain: 0};
  const gain = Math.max(0, Math.min(1, Math.pow(1 - dist / maxDist, 1.4)));
  const pan = dist > 0.1 ? THREE.MathUtils.clamp(_toSrc.dot(_camRight) / dist, -0.95, 0.95) : 0;
  return {pan, gain};
}
