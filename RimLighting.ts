import * as THREE from 'three';
import {MAX_SHOCKWAVES, sharedShockwaveUniform} from './EngineQuality';

/** Shared mutable anchor keeping the directional shadow frustum locked onto the active hero/focal band. */
export const sharedShadowAnchor = {
  x: 0,
  y: 0,
  z: 0,
};

/**
 * Shared live uniforms driving the organic continuous environmental rim-light
 * loop + action/hit reactive flashes across both pixel sprites and 3D meshes.
 */
export interface RimUniformBag {
  uRimColor: {value: THREE.Color};
  uRimIntensity: {value: number};
  uRimPower: {value: number};
  uRimTime: {value: number};
  uPlayerPos: {value: THREE.Vector3};
  uPlayerVel: {value: THREE.Vector3};
  uWindVec: {value: THREE.Vector3};
  uWetness: {value: number};
}

export const sharedRimUniforms: RimUniformBag = {
  uRimColor: {value: new THREE.Color('#ffdfa0')},
  uRimIntensity: {value: 0.42},
  uRimPower: {value: 3.1},
  uRimTime: {value: 0},
  uPlayerPos: {value: new THREE.Vector3(0, 0, 0)},
  uPlayerVel: {value: new THREE.Vector3(0, 0, 0)},
  uWindVec: {value: new THREE.Vector3(1.4, 0, 0.6)},
  uWetness: {value: 0.08},
};

/** Updates live fluid weather wind & wetness uniforms driving foliage sway and damp sheen. */
export function updateWeatherRimUniforms(windX: number, windZ: number, wetness: number): void {
  sharedRimUniforms.uWindVec.value.set(windX, 0, windZ);
  sharedRimUniforms.uWetness.value = wetness;
}

/** Updates live player physics position/velocity driving Breath-of-the-Wild grass bending. */
export function updateGrassPlayerPhysics(
  x: number,
  y: number,
  z: number,
  vx = 0,
  vz = 0,
): void {
  sharedRimUniforms.uPlayerPos.value.set(x, y, z);
  sharedRimUniforms.uPlayerVel.value.set(vx, 0, vz);
}

/**
 * Unified dynamic Day/Night lighting state — SINGLE source of truth shared by
 * `SkyDome`, `SunLight`, `VolumetricLightRays`, `DoorLantern`, `StoneBrazier`,
 * `OpenWorldScatter`, fog, and sprite rim shaders. Zero React re-renders.
 */
export const dayCycleState = {
  timeOfDay: 0.34,
  /** 0 = bright golden afternoon, 0.55 = fiery sunset, 1 = deep night. */
  factor: 0,
  /** 0 = day/sunset, 1 = full moonlit night. */
  nightFactor: 0,
  /** -1..1 raw solar elevation above horizon. */
  sunElevation: 0.72,
  /** Azimuth angle (radians) sweeping east -> south -> west. */
  sunAzimuth: 0.85,
  label: 'Golden Hour',
  cycleSeconds: 240,
  /** Canonical unit vector pointing FROM the world toward the sun disc. */
  sunDir: new THREE.Vector3(-0.62, 0.58, 0.52).normalize(),
  /** Canonical unit vector pointing FROM the world toward the moon disc. */
  moonDir: new THREE.Vector3(0.55, 0.62, 0.56).normalize(),
  /** Active shadow-casting key light direction (sun by day, moon by night). */
  keyLightDir: new THREE.Vector3(-0.62, 0.58, 0.52).normalize(),
  /** Smoothly interpolated atmospheric colors synced across sky, fog & rays. */
  skyZenith: new THREE.Color('#4a76a8'),
  skyHorizon: new THREE.Color('#f2c896'),
  fogColor: new THREE.Color('#c89f72'),
  sunLightColor: new THREE.Color('#ffe1b2'),
  hemiSkyColor: new THREE.Color('#a6c6e4'),
  hemiGroundColor: new THREE.Color('#6f5236'),
  ambientTint: new THREE.Color('#d9c9b4'),
  rayColor: new THREE.Color('#ffe4ae'),
  /** Multipliers applied smoothly over CONFIG baselines (no step jumps). */
  sunIntensityMult: 1.0,
  ambientMult: 0.72,
  hemiMult: 0.92,
  rayIntensity: 1.0,
};

/**
 * Imperative combat lighting surge state driving a real moving `pointLight`
 * on Dawnbreaker, Ember Fury, Flash Step, Parry, Waystones, and Titan sigil breaks!
 */
export const combatLightSurge = {
  active: false,
  x: 0,
  y: 1.5,
  z: 0,
  color: new THREE.Color('#fde047'),
  intensity: 0,
  maxIntensity: 0,
  timer: 0,
  duration: 0.5,
  distance: 16,
};

export function triggerCombatLightSurge(
  x: number,
  y: number,
  z: number,
  hexColor: string,
  intensity = 28,
  duration = 0.55,
  distance = 16,
) {
  combatLightSurge.active = true;
  combatLightSurge.x = x;
  combatLightSurge.y = y;
  combatLightSurge.z = z;
  combatLightSurge.color.set(hexColor);
  combatLightSurge.maxIntensity = Math.max(combatLightSurge.intensity, intensity);
  combatLightSurge.intensity = combatLightSurge.maxIntensity;
  combatLightSurge.duration = Math.max(0.15, duration);
  combatLightSurge.timer = combatLightSurge.duration;
  combatLightSurge.distance = distance;
}

// Pre-allocated keyframe palettes for smooth C1-continuous time-of-day blending
interface TimeKeyframe {
  t: number;
  label: string;
  factor: number;
  nightFactor: number;
  zenith: THREE.Color;
  horizon: THREE.Color;
  fog: THREE.Color;
  sun: THREE.Color;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  ambient: THREE.Color;
  ray: THREE.Color;
  sunMult: number;
  ambientMult: number;
  hemiMult: number;
  rayMult: number;
}

const KEYFRAMES: readonly TimeKeyframe[] = [
  {
    t: 0.0,
    label: 'Moonlit Night',
    factor: 1.0,
    nightFactor: 1.0,
    zenith: new THREE.Color('#121a30'),
    horizon: new THREE.Color('#273554'),
    fog: new THREE.Color('#202a42'),
    sun: new THREE.Color('#9fc4f2'),
    hemiSky: new THREE.Color('#3b5682'),
    hemiGround: new THREE.Color('#241e21'),
    ambient: new THREE.Color('#5a6e94'),
    ray: new THREE.Color('#9fc4ff'),
    sunMult: 0.52,
    ambientMult: 0.36,
    hemiMult: 0.58,
    rayMult: 0.42,
  },
  {
    t: 0.16,
    label: 'Dawn Gold',
    factor: 0.52,
    nightFactor: 0.25,
    zenith: new THREE.Color('#3d4e78'),
    horizon: new THREE.Color('#eba178'),
    fog: new THREE.Color('#b67d62'),
    sun: new THREE.Color('#ffbe8a'),
    hemiSky: new THREE.Color('#8ea5cc'),
    hemiGround: new THREE.Color('#594132'),
    ambient: new THREE.Color('#c79f8b'),
    ray: new THREE.Color('#ffc28e'),
    sunMult: 0.85,
    ambientMult: 0.58,
    hemiMult: 0.78,
    rayMult: 0.82,
  },
  {
    t: 0.32,
    label: 'Golden Hour',
    factor: 0.0,
    nightFactor: 0.0,
    // Crisp high-contrast warm solar key vs cool slate-indigo valley shadows
    zenith: new THREE.Color('#202c3b'),
    horizon: new THREE.Color('#e5be8a'),
    fog: new THREE.Color('#5a6a70'),
    sun: new THREE.Color('#ffe4ad'),
    hemiSky: new THREE.Color('#7490c4'),
    hemiGround: new THREE.Color('#2e334a'),
    ambient: new THREE.Color('#8e9dc0'),
    ray: new THREE.Color('#ffebb6'),
    sunMult: 1.32,
    ambientMult: 0.48,
    hemiMult: 0.72,
    rayMult: 1.34,
  },
  {
    t: 0.52,
    label: 'Golden Hour',
    factor: 0.12,
    nightFactor: 0.0,
    zenith: new THREE.Color('#182130'),
    horizon: new THREE.Color('#f0a262'),
    fog: new THREE.Color('#605964'),
    sun: new THREE.Color('#ffc470'),
    hemiSky: new THREE.Color('#627ab2'),
    hemiGround: new THREE.Color('#262840'),
    ambient: new THREE.Color('#8490b2'),
    ray: new THREE.Color('#ffda96'),
    sunMult: 1.38,
    ambientMult: 0.44,
    hemiMult: 0.64,
    rayMult: 1.38,
  },
  {
    t: 0.66,
    label: 'Amber Sunset',
    factor: 0.58,
    nightFactor: 0.08,
    zenith: new THREE.Color('#332b4f'),
    horizon: new THREE.Color('#e87842'),
    fog: new THREE.Color('#8c4f38'),
    sun: new THREE.Color('#ff9a52'),
    hemiSky: new THREE.Color('#7b79a8'),
    hemiGround: new THREE.Color('#3c3244'),
    ambient: new THREE.Color('#9c7a6c'),
    ray: new THREE.Color('#ff9e59'),
    sunMult: 0.92,
    ambientMult: 0.44,
    hemiMult: 0.6,
    rayMult: 0.94,
  },
  {
    t: 0.8,
    label: 'Twilight Glow',
    factor: 0.88,
    nightFactor: 0.72,
    zenith: new THREE.Color('#1d2442'),
    horizon: new THREE.Color('#493f66'),
    fog: new THREE.Color('#31304b'),
    sun: new THREE.Color('#9ab2e0'),
    hemiSky: new THREE.Color('#4a608e'),
    hemiGround: new THREE.Color('#2d252b'),
    ambient: new THREE.Color('#6e7296'),
    ray: new THREE.Color('#b0a8f5'),
    sunMult: 0.58,
    ambientMult: 0.42,
    hemiMult: 0.62,
    rayMult: 0.55,
  },
  {
    t: 1.0,
    label: 'Moonlit Night',
    factor: 1.0,
    nightFactor: 1.0,
    zenith: new THREE.Color('#121a30'),
    horizon: new THREE.Color('#273554'),
    fog: new THREE.Color('#202a42'),
    sun: new THREE.Color('#9fc4f2'),
    hemiSky: new THREE.Color('#3b5682'),
    hemiGround: new THREE.Color('#241e21'),
    ambient: new THREE.Color('#5a6e94'),
    ray: new THREE.Color('#9fc4ff'),
    sunMult: 0.52,
    ambientMult: 0.36,
    hemiMult: 0.58,
    rayMult: 0.42,
  },
];

const _baseGolden = new THREE.Color('#ffdf9e');
const _warmEmber = new THREE.Color('#ff9640');
const _coolSlate = new THREE.Color('#8ab6eb');
const _spikeColor = new THREE.Color('#fff0c0');
const _blendTarget = new THREE.Color();

interface RimPulseState {
  nextEventTimer: number;
  eventTimer: number;
  eventDuration: number;
  eventColor: THREE.Color;
  eventBoost: number;
  actionBoost: number;
  actionColor: THREE.Color;
}

const rimState: RimPulseState = {
  nextEventTimer: 2.2,
  eventTimer: 0,
  eventDuration: 2.6,
  eventColor: new THREE.Color('#ffdf9e'),
  eventBoost: 0,
  actionBoost: 0,
  actionColor: new THREE.Color('#fff0c0'),
};

/**
 * Triggers a reactive environmental rim-light surge across the hero, sprites,
 * and entire 3D world (e.g. slash, crit, cleave, brazier stoke, heal, hit).
 */
export function triggerRimFlash(hexColor: string, strength = 1.0) {
  rimState.actionColor.set(hexColor);
  rimState.actionBoost = Math.max(rimState.actionBoost, Math.min(2.2, strength));
}

function smoothstep01(u: number): number {
  const c = Math.max(0, Math.min(1, u));
  return c * c * (3 - 2 * c);
}

/**
 * Updates the unified day/night cycle state from the master 0..1 clock.
 * Smoothly interpolates ALL palettes, intensities, and canonical 3D light
 * direction vectors so sky, shadows, light rays, and fog stay 100% locked!
 */
export function syncDayCycleClock(timeOfDay: number) {
  const t = ((timeOfDay % 1) + 1) % 1;
  dayCycleState.timeOfDay = t;

  // Locate surrounding keyframes and smoothstep-interpolate (zero pops!)
  let k0 = KEYFRAMES[0];
  let k1 = KEYFRAMES[1];
  for (let i = 0; i < KEYFRAMES.length - 1; i++) {
    if (t >= KEYFRAMES[i].t && t <= KEYFRAMES[i + 1].t) {
      k0 = KEYFRAMES[i];
      k1 = KEYFRAMES[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, k1.t - k0.t);
  const u = smoothstep01((t - k0.t) / span);

  dayCycleState.label = u < 0.5 ? k0.label : k1.label;
  dayCycleState.factor = THREE.MathUtils.lerp(k0.factor, k1.factor, u);
  dayCycleState.nightFactor = THREE.MathUtils.lerp(k0.nightFactor, k1.nightFactor, u);
  dayCycleState.skyZenith.copy(k0.zenith).lerp(k1.zenith, u);
  dayCycleState.skyHorizon.copy(k0.horizon).lerp(k1.horizon, u);
  dayCycleState.fogColor.copy(k0.fog).lerp(k1.fog, u);
  dayCycleState.sunLightColor.copy(k0.sun).lerp(k1.sun, u);
  dayCycleState.hemiSkyColor.copy(k0.hemiSky).lerp(k1.hemiSky, u);
  dayCycleState.hemiGroundColor.copy(k0.hemiGround).lerp(k1.hemiGround, u);
  dayCycleState.ambientTint.copy(k0.ambient).lerp(k1.ambient, u);
  dayCycleState.rayColor.copy(k0.ray).lerp(k1.ray, u);
  dayCycleState.sunIntensityMult = THREE.MathUtils.lerp(k0.sunMult, k1.sunMult, u);
  dayCycleState.ambientMult = THREE.MathUtils.lerp(k0.ambientMult, k1.ambientMult, u);
  dayCycleState.hemiMult = THREE.MathUtils.lerp(k0.hemiMult, k1.hemiMult, u);
  dayCycleState.rayIntensity = THREE.MathUtils.lerp(k0.rayMult, k1.rayMult, u);

  // Canonical sun orbital arc: rises at t=0.14 (East/+X), peaks high-diagonal
  // at t=0.40 (Golden Hour!), sets at t=0.69 (West/-X), dips under at night.
  const sunPhase = (t - 0.14) * Math.PI * 2;
  const rawElev = Math.sin(sunPhase);
  dayCycleState.sunElevation = rawElev;
  // Azimuth sweeps gently from +1.15 to -1.15 around the front-left diagonal
  const az = Math.cos(sunPhase) * 0.92;
  dayCycleState.sunAzimuth = az;

  // Sun unit vector pointing FROM the world TOWARD the sun disc
  const horizLen = Math.max(0.45, Math.sqrt(Math.max(0.01, 1 - rawElev * rawElev)));
  dayCycleState.sunDir
    .set(-Math.sin(az) * horizLen * 0.95 - 0.18, rawElev * 0.82, 0.56)
    .normalize();

  // Moon rises opposite the sun so it gracefully takes over at twilight/night
  dayCycleState.moonDir
    .set(Math.sin(az) * 0.62 + 0.18, Math.max(0.32, -rawElev * 0.68 + 0.25), 0.54)
    .normalize();

  // Key directional light direction (always kept safely elevated for clean shadows!)
  if (dayCycleState.nightFactor < 0.55) {
    dayCycleState.keyLightDir.copy(dayCycleState.sunDir);
    if (dayCycleState.keyLightDir.y < 0.36) {
      dayCycleState.keyLightDir.y = 0.36;
      dayCycleState.keyLightDir.normalize();
    }
  } else {
    dayCycleState.keyLightDir.copy(dayCycleState.moonDir);
    if (dayCycleState.keyLightDir.y < 0.42) {
      dayCycleState.keyLightDir.y = 0.42;
      dayCycleState.keyLightDir.normalize();
    }
  }
}

/**
 * Steps the continuous organic environmental rim-lighting loop each frame.
 */
export function updateEnvironmentalRim(
  dt: number,
  elapsed: number,
  focusFull: boolean,
  syncedTimeOfDay?: number,
) {
  sharedRimUniforms.uRimTime.value = elapsed;

  if (typeof syncedTimeOfDay === 'number') {
    syncDayCycleClock(syncedTimeOfDay);
  } else {
    const fallbackT = (0.34 + elapsed / dayCycleState.cycleSeconds) % 1;
    syncDayCycleClock(fallbackT);
  }

  // Decay dynamic combat surge light smoothly
  if (combatLightSurge.active) {
    combatLightSurge.timer -= dt;
    if (combatLightSurge.timer <= 0) {
      combatLightSurge.active = false;
      combatLightSurge.intensity = 0;
    } else {
      const p = combatLightSurge.timer / combatLightSurge.duration;
      combatLightSurge.intensity = combatLightSurge.maxIntensity * p * p;
    }
  }

  // Trigger randomized organic atmosphere waves (sunbreak, ember breath, breeze)
  rimState.nextEventTimer -= dt;
  if (rimState.nextEventTimer <= 0) {
    rimState.nextEventTimer = 3.2 + Math.random() * 5.0;
    rimState.eventDuration = 2.0 + Math.random() * 2.8;
    rimState.eventTimer = rimState.eventDuration;
    const pick = Math.random();
    if (pick < 0.42) {
      rimState.eventColor.copy(_baseGolden);
      rimState.eventBoost = 0.24 + Math.random() * 0.2;
    } else if (pick < 0.78) {
      rimState.eventColor.copy(_warmEmber);
      rimState.eventBoost = 0.28 + Math.random() * 0.22;
    } else {
      rimState.eventColor.copy(_coolSlate);
      rimState.eventBoost = 0.2 + Math.random() * 0.16;
    }
  }

  let envWave = 0;
  if (rimState.eventTimer > 0) {
    rimState.eventTimer = Math.max(0, rimState.eventTimer - dt);
    const p = 1 - rimState.eventTimer / Math.max(0.01, rimState.eventDuration);
    envWave = Math.sin(p * Math.PI) * rimState.eventBoost;
  }

  const breathe =
    0.22 +
    Math.sin(elapsed * 0.63) * 0.055 +
    Math.sin(elapsed * 1.41 + 1.2) * 0.032 +
    Math.cos(elapsed * 2.73) * 0.016 +
    (focusFull ? 0.08 : 0);

  if (rimState.actionBoost > 0.002) {
    rimState.actionBoost *= Math.exp(-5.4 * dt);
  } else {
    rimState.actionBoost = 0;
  }

  // Pull base rim tint directly from canonical ray/key light color
  _blendTarget.copy(dayCycleState.rayColor);
  if (envWave > 0.01) {
    _blendTarget.lerp(rimState.eventColor, Math.min(0.65, envWave * 1.5));
  }
  if (rimState.actionBoost > 0.02) {
    _spikeColor.copy(rimState.actionColor);
    _blendTarget.lerp(_spikeColor, Math.min(0.9, rimState.actionBoost * 0.7));
  }

  sharedRimUniforms.uRimColor.value.copy(_blendTarget);
  sharedRimUniforms.uRimIntensity.value = Math.min(
    1.65,
    breathe + envWave + rimState.actionBoost * 0.8 + dayCycleState.nightFactor * 0.1,
  );
}

/**
 * Injects subtle, performance-friendly Fresnel environmental rim lighting into
 * any MeshStandardMaterial — with optional GPU wind sway for canopies, grass,
 * awnings, and hanging banners so the valley feels alive!
 */
export function applyWorldRimLight(
  material: THREE.MeshStandardMaterial,
  weight = 0.56,
  power = 3.2,
  windStrength = 0,
): THREE.MeshStandardMaterial {
  const key = `briarhearth-rim-${weight.toFixed(2)}-${power.toFixed(1)}-w${windStrength.toFixed(3)}`;
  material.customProgramCacheKey = () => key;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = sharedRimUniforms.uRimColor;
    shader.uniforms.uRimIntensity = sharedRimUniforms.uRimIntensity;
    shader.uniforms.uRimTime = sharedRimUniforms.uRimTime;
    shader.uniforms.uPlayerPos = sharedRimUniforms.uPlayerPos;
    shader.uniforms.uPlayerVel = sharedRimUniforms.uPlayerVel;
    shader.uniforms.uWindVec = sharedRimUniforms.uWindVec;
    shader.uniforms.uWetness = sharedRimUniforms.uWetness;
    shader.uniforms.uShockwaves = sharedShockwaveUniform;
    shader.uniforms.uRimPower = {value: power};
    shader.uniforms.uRimWeight = {value: weight};

    if (windStrength > 0) {
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>\nuniform float uRimTime;\nuniform vec3 uPlayerPos;\nuniform vec3 uPlayerVel;\nuniform vec3 uWindVec;\nuniform vec4 uShockwaves[${MAX_SHOCKWAVES}];`,
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
           vec4 wp = modelMatrix * vec4(position, 1.0);
           #ifdef USE_INSTANCING
             wp = modelMatrix * instanceMatrix * vec4(position, 1.0);
           #endif
           float h = clamp(position.y + 0.55, 0.0, 2.5);
           float windSpd = min(14.5, length(uWindVec.xz));
           float windAmp = 0.65 + min(1.35, windSpd * 0.09);
           // Constant phase frequency (never multiply growing uRimTime by varying windSpd!)
           float w = sin(uRimTime * 1.65 + wp.x * 0.38 + wp.z * 0.31);
           transformed.x += (w * ${windStrength.toFixed(3)} * windAmp + uWindVec.x * ${(windStrength * 0.06).toFixed(3)}) * h;
           transformed.z += (cos(uRimTime * 1.28 + wp.z * 0.35) * ${(windStrength * 0.62).toFixed(3)} * windAmp + uWindVec.z * ${(windStrength * 0.06).toFixed(3)}) * h;
           // Breath-of-the-Wild interactive grass parting physics around hero & steed!
           vec2 pDelta = wp.xz - uPlayerPos.xz;
           float pDist = length(pDelta);
           if (pDist < 3.0 && pDist > 0.001 && abs(wp.y - uPlayerPos.y) < 3.4) {
             float push = (1.0 - pDist / 3.0);
             push = push * push * h;
             vec2 dir = pDelta / pDist;
             transformed.xz += dir * push * 1.9;
             transformed.y -= push * 0.54;
           }
           // Expanding shockwave ripples through grass & tree canopies (Dawnbreaker, Slam, Warp, Colossus!)
           for (int si = 0; si < ${MAX_SHOCKWAVES}; ++si) {
             vec4 sw = uShockwaves[si];
             if (sw.w > 0.005) {
               vec2 sD = wp.xz - sw.xy;
               float sDist = length(sD);
               float band = exp(-abs(sDist - sw.z) * 0.62) * sw.w;
               if (band > 0.01 && sDist > 0.001) {
                 vec2 sDir = sD / sDist;
                 transformed.xz += sDir * band * h * 1.45;
                 transformed.y -= band * h * 0.24;
               }
             }
           }`,
        );
    }

    shader.fragmentShader =
      `
      uniform vec3 uRimColor;
      uniform float uRimIntensity;
      uniform float uRimPower;
      uniform float uRimWeight;
      uniform float uRimTime;
      uniform float uWetness;
      ` + shader.fragmentShader;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      {
        vec3 rimN = normalize(normal);
        vec3 rimV = normalize(vViewPosition);
        float rimDot = 1.0 - clamp(dot(rimN, rimV), 0.0, 1.0);
        float rimFactor = pow(rimDot, uRimPower) * (0.65 + 0.35 * clamp(rimN.y * 0.5 + 0.5, 0.0, 1.0));
        // Punchier warm-top vs cool-underbody vertical light gradient grounding every surface
        float vertGrad = mix(0.79, 1.18, clamp(rimN.y * 0.5 + 0.5, 0.0, 1.0));
        gl_FragColor.rgb *= vertGrad;
        // Subtle damp sheen & cool darkening during live rain/storms!
        float wetK = clamp(uWetness, 0.0, 1.0);
        gl_FragColor.rgb *= mix(1.0, 0.88, wetK * 0.55);
        gl_FragColor.rgb += vec3(0.75, 0.88, 1.0) * pow(rimDot, 2.6) * wetK * 0.16;
        // Subtle drifting ambient chromatic iridescence (cyan / violet / gold / rose) on every grazing edge
        float chromaPhase = dot(rimN, vec3(0.7, 0.9, 0.55)) * 0.65 + rimDot * 1.15 + uRimTime * 0.22;
        vec3 chromaTint = 0.55 + 0.45 * cos(6.28318 * (chromaPhase + vec3(0.0, 0.33, 0.67)));
        vec3 mixedRim = mix(uRimColor, uRimColor * 0.6 + chromaTint * 0.65, 0.44);
        gl_FragColor.rgb += mixedRim * rimFactor * uRimIntensity * uRimWeight;
        float softIridesce = pow(rimDot, 1.55) * 0.055;
        gl_FragColor.rgb += (chromaTint - 0.35) * softIridesce * clamp(uRimWeight, 0.2, 0.9);
      }
      #include <dithering_fragment>
      `,
    );
  };
  material.needsUpdate = true;
  return material;
}

/**
 * Creates a crisp HD-2D pixel-sprite material with a tight 1-pixel edge rim
 * lighting halo driven live by `sharedRimUniforms`.
 */
export function createPixelSpriteRimMaterial(
  texture: THREE.CanvasTexture,
  weight = 0.88,
): THREE.ShaderMaterial {
  const img = texture.image as HTMLCanvasElement | undefined;
  const w = img?.width || 24;
  const h = img?.height || 36;

  return new THREE.ShaderMaterial({
    uniforms: {
      uMap: {value: texture},
      uTexel: {value: new THREE.Vector2(1 / w, 1 / h)},
      uRimColor: sharedRimUniforms.uRimColor,
      uRimIntensity: sharedRimUniforms.uRimIntensity,
      uRimTime: sharedRimUniforms.uRimTime,
      uRimWeight: {value: weight},
      uLightDir: {value: new THREE.Vector2(-0.7, 0.7)},
      uFlash: {value: 0.0},
      uTierColor: {value: new THREE.Color('#ffd166')},
      uTierGlow: {value: 0.0},
    },
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: true,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec2 uTexel;
      uniform vec3 uRimColor;
      uniform float uRimIntensity;
      uniform float uRimTime;
      uniform float uRimWeight;
      uniform vec2 uLightDir;
      uniform float uFlash;
      uniform vec3 uTierColor;
      uniform float uTierGlow;
      varying vec2 vUv;

      void main() {
        vec4 col = texture2D(uMap, vUv);
        if (col.a < 0.5) discard;

        float aL = texture2D(uMap, vUv + vec2(-uTexel.x, 0.0)).a;
        float aR = texture2D(uMap, vUv + vec2( uTexel.x, 0.0)).a;
        float aU = texture2D(uMap, vUv + vec2(0.0,  uTexel.y)).a;
        float aD = texture2D(uMap, vUv + vec2(0.0, -uTexel.y)).a;

        float edge = clamp(1.0 - min(min(aL, aR), min(aU, aD)), 0.0, 1.0);
        float sunEdge =
          (1.0 - step(0.5, aL)) * 0.62 +
          (1.0 - step(0.5, aU)) * 0.78 +
          (1.0 - step(0.5, aR)) * 0.32 +
          (1.0 - step(0.5, aD)) * 0.14;
        float rim = clamp(max(edge * 0.45, sunEdge * 0.75), 0.0, 1.0);

        // Delicate ambient chromatic dispersion on silhouette edges only (keeps interior pixels razor-sharp!)
        float chromaPhase = vUv.y * 1.45 + vUv.x * 0.9 + uRimTime * 0.32;
        vec3 chromaSpec = 0.55 + 0.45 * cos(6.28318 * (chromaPhase + vec3(0.0, 0.33, 0.67)));
        float leftFringe = (1.0 - step(0.5, aL));
        float rightFringe = (1.0 - step(0.5, aR));
        vec3 splitFringe =
          vec3(0.35, 0.85, 1.0) * leftFringe * 0.24 +
          vec3(1.0, 0.48, 0.88) * rightFringe * 0.22;

        float shoulderBand = smoothstep(0.42, 0.58, vUv.y) * (1.0 - smoothstep(0.62, 0.78, vUv.y));
        // Crisp warm-accent character pop against cool misty valley shadows
        vec3 baseRgb = col.rgb * vec3(1.15, 1.07, 0.97);
        vec3 rimBlend = mix(uRimColor, chromaSpec * 1.05, 0.26);
        vec3 tierTint = uTierColor * (rim * 0.75 + shoulderBand * 0.25) * uTierGlow;
        vec3 finalRgb = baseRgb + rimBlend * rim * uRimIntensity * uRimWeight * 1.26 + splitFringe * (0.42 + uRimIntensity * 0.5) + tierTint;
        finalRgb = mix(finalRgb, vec3(1.0, 0.96, 0.85), clamp(uFlash, 0.0, 0.85));

        gl_FragColor = vec4(finalRgb, col.a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `,
  });
}
