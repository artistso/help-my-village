/**
 * Real-World Fluid Weather Simulation Engine (Zero-GC, Long-Form Pacing)
 *
 * Models 7 slowly drifting synoptic weather cells circulating over the seamless
 * 1500×1500 Briarhearth realm. Each locale carries a gentle climatic affinity so
 * northern highlands favor snow, river/lake valleys draw rain & hurricanes,
 * open southern plains host breezes & occasional graceful tornado funnels, and
 * weather fronts migrate organically over minutes rather than jumping chaotically.
 *
 * Provides pure zero-allocation physics queries (`sampleWeatherAt`) driving:
 * - Wind vectors (`windX`, `windZ`, `windSpeed`) -> grass/trees, leaves, rain slant,
 *   hang-glider drift/lift, golf ball aerodynamics & gentle hero/horse push.
 * - Vortex physics -> Hurricane eyewall circulation with a REAL calm eye, plus
 *   localized Tornado swirl, gentle inward pull & playful updraft lift.
 * - Surface wetness (`wetness`) -> road/cobble Fresnel sheen & slick rally drifts.
 * - Atmospheric clarity (`cloudCover`, `fogDensity`, `lightningFlash`, `tempC`, `pressureHpa`).
 */

export type FluidWeatherType =
  | 'clear'
  | 'breeze'
  | 'mist'
  | 'rain'
  | 'snow'
  | 'thunderstorm'
  | 'hurricane'
  | 'tornado';

export interface WeatherCell {
  id: string;
  type: FluidWeatherType;
  label: string;
  x: number;
  z: number;
  vx: number;
  vz: number;
  /** Outer meteorological influence radius (m). */
  radius: number;
  /** Calm inner eye radius (used for hurricanes). */
  eyeRadius: number;
  /** 0..1 mature strength smoothly fading in/out over its long lifecycle. */
  strength: number;
  targetStrength: number;
  /** Elapsed age in seconds & total slow lifecycle duration (minutes!). */
  age: number;
  lifeSec: number;
  /** Tangential rotation direction (+1 CCW northern hemisphere, -1 CW). */
  spinDir: 1 | -1;
  /** Max tangential wind speed (m/s equivalent in game units). */
  swirlSpeed: number;
  /** Phase seed for gentle meandering & lightning timing. */
  seed: number;
  /** Current lightning pulse (0..1) for thunderstorm / hurricane eyewall. */
  lightning: number;
  lightningCd: number;
  /** Color hint for world map & orbital cloud tinting. */
  color: string;
}

export interface LocalWeatherSample {
  type: FluidWeatherType;
  label: string;
  intensity: number; // 0..1
  windX: number;
  windZ: number;
  windSpeed: number;
  precipitation: number; // 0..1 (rain/snow/storm)
  rainAmount: number; // 0..1
  snowAmount: number; // 0..1
  cloudCover: number; // 0..1
  wetness: number; // 0..1
  fogDensity: number; // 0..1
  mistAmount: number; // 0..1
  tempC: number;
  pressureHpa: number;
  vortexPullX: number;
  vortexPullZ: number;
  vortexLift: number;
  lightningFlash: number;
  inHurricaneEye: boolean;
  nearestStormDist: number;
}

export interface WeatherCellMapEntry {
  id: string;
  type: FluidWeatherType;
  label: string;
  x: number;
  z: number;
  radius: number;
  eyeRadius: number;
  strength: number;
  color: string;
}

export const WEATHER_META: Record<
  FluidWeatherType,
  {label: string; color: string; short: string; icon: string}
> = {
  clear: {label: 'Clear Skies', color: '#fde047', short: 'Sun', icon: '☀'},
  breeze: {label: 'Autumn Breeze', color: '#a3e635', short: 'Breeze', icon: '🍃'},
  mist: {label: 'Valley Mist', color: '#cbd5e1', short: 'Mist', icon: '🌫'},
  rain: {label: 'Gentle Rain', color: '#60a5fa', short: 'Rain', icon: '🌧'},
  snow: {label: 'Snowfall', color: '#bae6fd', short: 'Snow', icon: '❄'},
  thunderstorm: {label: 'Thunderstorm', color: '#818cf8', short: 'Storm', icon: '⛈'},
  hurricane: {label: 'Hurricane', color: '#38bdf8', short: 'Hurricane', icon: '🌀'},
  tornado: {label: 'Tornado Funnel', color: '#f59e0b', short: 'Tornado', icon: '🌪'},
};

const REALM_WRAP = 640;

const CELL_COLORS: Record<FluidWeatherType, string> = {
  clear: '#fde047',
  breeze: '#a3e635',
  mist: '#cbd5e1',
  rain: '#60a5fa',
  snow: '#bae6fd',
  thunderstorm: '#818cf8',
  hurricane: '#38bdf8',
  tornado: '#f59e0b',
};

function makeInitialCells(): WeatherCell[] {
  return [
    {
      id: 'cell-hurricane-se',
      type: 'hurricane',
      label: 'Hurricane Azure',
      x: 255,
      z: 215,
      vx: -1.8,
      vz: -1.0,
      radius: 195,
      eyeRadius: 34,
      strength: 0.72,
      targetStrength: 0.92,
      age: 40,
      lifeSec: 460,
      spinDir: 1,
      swirlSpeed: 10.5,
      seed: 1.1,
      lightning: 0,
      lightningCd: 9.0,
      color: CELL_COLORS.hurricane,
    },
    {
      id: 'cell-tornado-sw',
      type: 'tornado',
      label: 'Plains Twister',
      x: -245,
      z: 235,
      vx: 2.2,
      vz: -1.35,
      radius: 92,
      eyeRadius: 0,
      strength: 0.78,
      targetStrength: 0.88,
      age: 18,
      lifeSec: 320,
      spinDir: 1,
      swirlSpeed: 12.0,
      seed: 2.7,
      lightning: 0,
      lightningCd: 99,
      color: CELL_COLORS.tornado,
    },
    {
      id: 'cell-snow-north',
      type: 'snow',
      label: 'Frostspire Squall',
      x: -20,
      z: -310,
      vx: 1.6,
      vz: 0.65,
      radius: 215,
      eyeRadius: 0,
      strength: 0.85,
      targetStrength: 0.9,
      age: 35,
      lifeSec: 520,
      spinDir: 1,
      swirlSpeed: 3.4,
      seed: 4.3,
      lightning: 0,
      lightningCd: 99,
      color: CELL_COLORS.snow,
    },
    {
      id: 'cell-storm-east',
      type: 'thunderstorm',
      label: 'Silverbrook Storm',
      x: 315,
      z: -155,
      vx: -1.45,
      vz: 1.15,
      radius: 170,
      eyeRadius: 0,
      strength: 0.74,
      targetStrength: 0.88,
      age: 22,
      lifeSec: 410,
      spinDir: 1,
      swirlSpeed: 5.8,
      seed: 5.9,
      lightning: 0,
      lightningCd: 6.5,
      color: CELL_COLORS.thunderstorm,
    },
    {
      id: 'cell-rain-west',
      type: 'rain',
      label: 'Oakhaven Shower',
      x: -310,
      z: -80,
      vx: 1.5,
      vz: 0.75,
      radius: 165,
      eyeRadius: 0,
      strength: 0.68,
      targetStrength: 0.78,
      age: 60,
      lifeSec: 390,
      spinDir: -1,
      swirlSpeed: 2.6,
      seed: 7.4,
      lightning: 0,
      lightningCd: 99,
      color: CELL_COLORS.rain,
    },
    {
      id: 'cell-mist-river',
      type: 'mist',
      label: 'Mirror Mist',
      x: 160,
      z: 55,
      vx: -0.9,
      vz: 0.8,
      radius: 125,
      eyeRadius: 0,
      strength: 0.65,
      targetStrength: 0.72,
      age: 12,
      lifeSec: 350,
      spinDir: 1,
      swirlSpeed: 1.2,
      seed: 9.2,
      lightning: 0,
      lightningCd: 99,
      color: CELL_COLORS.mist,
    },
    {
      id: 'cell-breeze-south',
      type: 'breeze',
      label: 'Harvest Gust',
      x: -35,
      z: 205,
      vx: 1.35,
      vz: -0.8,
      radius: 160,
      eyeRadius: 0,
      strength: 0.6,
      targetStrength: 0.72,
      age: 20,
      lifeSec: 440,
      spinDir: -1,
      swirlSpeed: 3.8,
      seed: 11.5,
      lightning: 0,
      lightningCd: 99,
      color: CELL_COLORS.breeze,
    },
  ];
}

/** Shared singleton fluid weather state (zero allocations during `useFrame`). */
export const fluidWeatherState = {
  simTime: 0,
  /** Slow synoptic background wind vector drifting smoothly over long timescales. */
  baseWindX: 1.65,
  baseWindZ: 0.75,
  /** Global ambient wetness inertia around the hero for slick gleaming roads/cobbles. */
  heroWetness: 0.08,
  /** Latest global lightning flash spike (0..1) felt gently across nearby sky/rim light. */
  globalLightning: 0,
  /** 7 slowly migrating fluid weather cells across the 1500x1500 realm. */
  cells: makeInitialCells(),
  /** Current pre-allocated hero weather sample synced once per frame. */
  heroSample: {
    type: 'clear' as FluidWeatherType,
    label: 'Clear Skies',
    intensity: 0,
    windX: 1.65,
    windZ: 0.75,
    windSpeed: 1.8,
    precipitation: 0,
    rainAmount: 0,
    snowAmount: 0,
    cloudCover: 0.14,
    wetness: 0.08,
    fogDensity: 0,
    mistAmount: 0,
    tempC: 17,
    pressureHpa: 1016,
    vortexPullX: 0,
    vortexPullZ: 0,
    vortexLift: 0,
    lightningFlash: 0,
    inHurricaneEye: false,
    nearestStormDist: 999,
  } as LocalWeatherSample,
};

function smooth01(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

/** Locale climatic affinity: returns natural morph target when a long cell matures & rotates. */
function pickLocaleNextType(x: number, z: number, current: FluidWeatherType): FluidWeatherType {
  // Northern highlands stay crisp & wintry
  if (z < -165) {
    return current === 'snow' ? 'breeze' : current === 'breeze' ? 'mist' : 'snow';
  }
  // Eastern river & lake moisture corridor cycles between rain, thunderstorm & hurricane!
  if (x > 110 && z > -20) {
    return current === 'hurricane'
      ? 'thunderstorm'
      : current === 'thunderstorm'
        ? 'rain'
        : current === 'rain'
          ? 'mist'
          : 'hurricane';
  }
  // Open southwest/southern plains trade breezes, showers, and roaming tornado funnels
  if (z > 130 && x < 80) {
    return current === 'tornado'
      ? 'breeze'
      : current === 'breeze'
        ? 'rain'
        : current === 'rain'
          ? 'thunderstorm'
          : 'tornado';
  }
  // Western forests shift gently between rain, mist & autumn breeze
  if (x < -120) {
    return current === 'rain' ? 'mist' : current === 'mist' ? 'breeze' : 'rain';
  }
  // Central Briarhearth stays mostly pleasant, receiving occasional gentle fronts
  return current === 'mist' ? 'breeze' : current === 'rain' ? 'mist' : 'rain';
}

function getTypeRadiusAndSwirl(type: FluidWeatherType): {
  radius: number;
  eyeRadius: number;
  swirl: number;
  life: number;
} {
  switch (type) {
    case 'hurricane':
      return {radius: 195, eyeRadius: 34, swirl: 10.5, life: 460};
    case 'tornado':
      return {radius: 92, eyeRadius: 0, swirl: 12.0, life: 320};
    case 'thunderstorm':
      return {radius: 170, eyeRadius: 0, swirl: 5.8, life: 410};
    case 'snow':
      return {radius: 215, eyeRadius: 0, swirl: 3.4, life: 520};
    case 'rain':
      return {radius: 165, eyeRadius: 0, swirl: 2.6, life: 390};
    case 'mist':
      return {radius: 130, eyeRadius: 0, swirl: 1.2, life: 350};
    case 'breeze':
      return {radius: 160, eyeRadius: 0, swirl: 3.8, life: 440};
    default:
      return {radius: 140, eyeRadius: 0, swirl: 1.8, life: 420};
  }
}

function makeCellLabel(type: FluidWeatherType, x: number, z: number): string {
  if (type === 'hurricane') return z > 0 ? 'Hurricane Azure' : 'Cyclone Borealis';
  if (type === 'tornado') return x < 0 ? 'Plains Twister' : 'Amber Funnel';
  if (type === 'snow') return 'Frostspire Squall';
  if (type === 'thunderstorm') return x > 0 ? 'Silverbrook Storm' : 'Ridge Tempest';
  if (type === 'rain') return x < 0 ? 'Oakhaven Shower' : 'Valley Rain';
  if (type === 'mist') return 'Mirror Mist';
  if (type === 'breeze') return 'Harvest Gust';
  return 'Clear Skies';
}

/**
 * Advances the slow fluid synoptic weather simulation once per frame (zero GC).
 * Even over a 10+ minute session, weather glides organically between locales
 * instead of flickering abruptly.
 */
export function stepFluidWeather(dt: number, heroX: number, heroZ: number): LocalWeatherSample {
  const safeDt = Math.min(dt, 0.08);
  const st = fluidWeatherState;
  st.simTime += safeDt;
  const t = st.simTime;

  // Very slow global jet-stream rotation (period ~12 minutes)
  const jetAng = t * 0.009 + Math.sin(t * 0.004) * 0.45;
  const jetSpeed = 1.6 + Math.sin(t * 0.017) * 0.55;
  st.baseWindX = Math.cos(jetAng) * jetSpeed;
  st.baseWindZ = Math.sin(jetAng) * jetSpeed;

  let maxLightning = 0;

  for (let i = 0; i < st.cells.length; i++) {
    const c = st.cells[i];
    c.age += safeDt;

    // Gentle fluid curl-like meandering drift (slow & readable!)
    const swirlBias = c.type === 'tornado' ? 1.55 : c.type === 'hurricane' ? 0.68 : 0.42;
    const steerX =
      st.baseWindX * 0.72 + Math.sin(t * 0.025 + c.seed + c.z * 0.004) * swirlBias;
    const steerZ =
      st.baseWindZ * 0.72 + Math.cos(t * 0.021 + c.seed + c.x * 0.004) * swirlBias;

    c.vx += (steerX - c.vx) * Math.min(1, safeDt * 0.25);
    c.vz += (steerZ - c.vz) * Math.min(1, safeDt * 0.25);

    c.x += c.vx * safeDt;
    c.z += c.vz * safeDt;

    // Smooth boundary wrap around outer 1280m meteorological basin so fronts keep gliding!
    if (c.x > REALM_WRAP) c.x = -REALM_WRAP + 20;
    else if (c.x < -REALM_WRAP) c.x = REALM_WRAP - 20;
    if (c.z > REALM_WRAP) c.z = -REALM_WRAP + 20;
    else if (c.z < -REALM_WRAP) c.z = REALM_WRAP - 20;

    // Smooth long-form growth -> maturity -> dissipation -> locale-aware morphing!
    const lifeU = c.age / Math.max(60, c.lifeSec);
    if (lifeU < 0.16) {
      c.strength = Math.max(0.18, smooth01(lifeU / 0.16) * c.targetStrength);
    } else if (lifeU > 0.84) {
      const fadeOut = 1 - smooth01((lifeU - 0.84) / 0.16);
      c.strength = Math.max(0.05, fadeOut * c.targetStrength);
    } else {
      c.strength += (c.targetStrength - c.strength) * Math.min(1, safeDt * 0.25);
    }

    if (c.age >= c.lifeSec) {
      c.age = 0;
      const nextType = pickLocaleNextType(c.x, c.z, c.type);
      c.type = nextType;
      const spec = getTypeRadiusAndSwirl(nextType);
      c.radius = spec.radius;
      c.eyeRadius = spec.eyeRadius;
      c.swirlSpeed = spec.swirl;
      c.lifeSec = spec.life;
      c.targetStrength = 0.78 + ((i * 37) % 20) * 0.01;
      c.strength = 0.15;
      c.label = makeCellLabel(nextType, c.x, c.z);
      c.color = CELL_COLORS[nextType];
    }

    // Calm rhythmic lightning pulses on active thunderstorms & hurricanes
    if (c.lightning > 0.01) {
      c.lightning *= Math.exp(-5.2 * safeDt);
    } else {
      c.lightning = 0;
    }
    if (c.type === 'thunderstorm' || c.type === 'hurricane') {
      c.lightningCd -= safeDt;
      if (c.lightningCd <= 0) {
        c.lightningCd = (c.type === 'hurricane' ? 6.5 : 8.5) + ((c.seed * 3.1) % 5.5);
        c.lightning = 0.82 * c.strength;
      }
      if (c.lightning > maxLightning) maxLightning = c.lightning;
    }
  }

  st.globalLightning = maxLightning;

  // Sample weather at hero location and smoothly accumulate wetness inertia
  sampleWeatherAt(heroX, heroZ, st.heroSample);
  const targetWet = Math.max(
    st.heroSample.rainAmount * 0.92,
    st.heroSample.snowAmount * 0.35,
    st.heroSample.mistAmount * 0.25,
  );
  // Gets damp smoothly when raining, dries gently over ~30s when clear
  const wetRate = targetWet > st.heroWetness ? 0.18 : 0.035;
  st.heroWetness += (targetWet - st.heroWetness) * Math.min(1, safeDt * wetRate);
  st.heroSample.wetness = st.heroWetness;

  return st.heroSample;
}

/**
 * Queries real-world blended weather & fluid vortex physics at any `(x, z)` point
 * across the 1500x1500 realm. Strictly zero allocations!
 */
export function sampleWeatherAt(
  x: number,
  z: number,
  out: LocalWeatherSample = fluidWeatherState.heroSample,
): LocalWeatherSample {
  const st = fluidWeatherState;
  const t = st.simTime;

  // Gentle gust breathing layered on base synoptic jet stream
  const gust = 0.82 + 0.18 * Math.sin(t * 0.38 + x * 0.01) * Math.cos(t * 0.26 - z * 0.01);
  let windX = st.baseWindX * gust;
  let windZ = st.baseWindZ * gust;
  let rain = 0;
  let snow = 0;
  let mist = 0;
  let cloud = 0.14;
  let fog = 0;
  let pullX = 0;
  let pullZ = 0;
  let lift = 0;
  let lightning = 0;
  let pressure = 1016;
  let tempC = z < -180 ? 2 : z > 180 ? 19 : 16;
  let inEye = false;
  let nearestStorm = 999;

  let domType: FluidWeatherType = 'clear';
  let domLabel = 'Clear Skies';
  let domWeight = 0.18;

  for (let i = 0; i < st.cells.length; i++) {
    const c = st.cells[i];
    const dx = x - c.x;
    const dz = z - c.z;
    const d = Math.hypot(dx, dz);
    if (d >= c.radius) continue;

    if (
      (c.type === 'thunderstorm' || c.type === 'hurricane' || c.type === 'tornado') &&
      d < nearestStorm
    ) {
      nearestStorm = d;
    }

    const norm = d / c.radius;
    let w = (1 - smooth01(norm)) * c.strength;
    if (w <= 0.005) continue;

    const invD = d > 0.05 ? 1 / d : 0;
    const nx = dx * invD;
    const nz = dz * invD;
    // Perpendicular tangential swirl vector (CCW when spinDir = +1)
    const tx = -nz * c.spinDir;
    const tz = nx * c.spinDir;

    if (c.type === 'hurricane') {
      // Real-world Hurricane eye vs raging eyewall profile!
      if (d < c.eyeRadius) {
        inEye = true;
        const eyeQuiet = 1 - smooth01(d / c.eyeRadius);
        cloud = Math.max(cloud, 0.25 * (1 - eyeQuiet * 0.7));
        pressure -= 44 * c.strength;
        if (c.strength * 0.65 > domWeight) {
          domWeight = c.strength * 0.65;
          domType = 'hurricane';
          domLabel = `${c.label} (Eye)`;
        }
        continue;
      }
      // Eyewall peaks smoothly right outside the eye, then decays outward
      const eyewallU = (d - c.eyeRadius) / Math.max(1, c.radius - c.eyeRadius);
      const eyewallBand = Math.sin(Math.min(1, eyewallU) * Math.PI) * 0.4 + (1 - eyewallU) * 0.6;
      const hw = eyewallBand * c.strength;
      windX += tx * c.swirlSpeed * hw - nx * 2.1 * hw;
      windZ += tz * c.swirlSpeed * hw - nz * 2.1 * hw;
      rain = Math.min(1, rain + hw * 0.96);
      cloud = Math.min(1, cloud + hw * 0.9);
      fog = Math.min(1, fog + hw * 0.45);
      pressure -= 38 * hw;
      tempC -= 3 * hw;
      lightning = Math.max(lightning, c.lightning * hw);
      w = hw;
    } else if (c.type === 'tornado') {
      // Graceful localized swirling vortex funnel (gentle enough to be fun & survivable!)
      const coreFactor = Math.exp(-Math.pow(d / 28, 2));
      const tw = Math.max(w, coreFactor * c.strength);
      windX += tx * c.swirlSpeed * tw;
      windZ += tz * c.swirlSpeed * tw;
      cloud = Math.min(1, cloud + tw * 0.65);
      fog = Math.min(1, fog + coreFactor * 0.45);
      pressure -= 28 * coreFactor * c.strength;
      // Physical vortex pull & playful updraft lift inside ~34m of the funnel
      if (d < 36) {
        const vProx = (1 - smooth01(d / 36)) * c.strength;
        pullX += (-nx * 2.6 + tx * 4.4) * vProx;
        pullZ += (-nz * 2.6 + tz * 4.4) * vProx;
        lift += 9.8 * vProx * (d < 14 ? 1.25 : 0.72);
      }
      w = tw;
    } else if (c.type === 'thunderstorm') {
      windX += tx * c.swirlSpeed * w + st.baseWindX * 0.45 * w;
      windZ += tz * c.swirlSpeed * w + st.baseWindZ * 0.45 * w;
      rain = Math.min(1, rain + w * 0.88);
      cloud = Math.min(1, cloud + w * 0.86);
      fog = Math.min(1, fog + w * 0.36);
      pressure -= 16 * w;
      tempC -= 2 * w;
      lightning = Math.max(lightning, c.lightning * w);
    } else if (c.type === 'rain') {
      windX += tx * c.swirlSpeed * w;
      windZ += tz * c.swirlSpeed * w;
      rain = Math.min(1, rain + w * 0.62);
      cloud = Math.min(1, cloud + w * 0.65);
      fog = Math.min(1, fog + w * 0.22);
      pressure -= 8 * w;
      tempC -= 1.5 * w;
    } else if (c.type === 'snow') {
      windX += tx * c.swirlSpeed * w;
      windZ += tz * c.swirlSpeed * w;
      snow = Math.min(1, snow + w * 0.88);
      cloud = Math.min(1, cloud + w * 0.68);
      fog = Math.min(1, fog + w * 0.32);
      pressure -= 6 * w;
      tempC = Math.min(tempC, 1 - 5 * w);
    } else if (c.type === 'mist') {
      mist = Math.min(1, mist + w * 0.82);
      fog = Math.min(1, fog + w * 0.62);
      cloud = Math.min(1, cloud + w * 0.32);
      tempC -= 1.0 * w;
    } else if (c.type === 'breeze') {
      windX += tx * c.swirlSpeed * w + st.baseWindX * 0.6 * w;
      windZ += tz * c.swirlSpeed * w + st.baseWindZ * 0.6 * w;
      cloud = Math.min(1, cloud + w * 0.22);
    }

    if (w > domWeight) {
      domWeight = w;
      domType = c.type;
      domLabel = c.label;
    }
  }

  // Softly bias central village square so it stays cozy except during passing fronts
  if (domType === 'clear') {
    const breezeSpd = Math.hypot(windX, windZ);
    if (breezeSpd > 2.2) {
      domType = 'breeze';
      domLabel = 'Autumn Breeze';
    }
  }

  // Clamp maximum physical wind safely so players stay fully in control
  const rawSpd = Math.hypot(windX, windZ);
  if (rawSpd > 14.5) {
    const s = 14.5 / rawSpd;
    windX *= s;
    windZ *= s;
  }

  out.type = domType;
  out.label = domLabel;
  out.intensity = Math.min(1, domWeight);
  out.windX = windX;
  out.windZ = windZ;
  out.windSpeed = Math.min(14.5, rawSpd);
  out.rainAmount = rain;
  out.snowAmount = snow;
  out.precipitation = Math.max(rain, snow);
  out.cloudCover = Math.min(1, cloud);
  out.wetness = st.heroWetness;
  out.fogDensity = Math.min(1, fog);
  out.mistAmount = mist;
  out.tempC = Math.round(tempC);
  out.pressureHpa = Math.round(pressure);
  out.vortexPullX = pullX;
  out.vortexPullZ = pullZ;
  out.vortexLift = lift;
  out.lightningFlash = lightning;
  out.inHurricaneEye = inEye;
  out.nearestStormDist = nearestStorm;
  return out;
}

/** Lightweight read-only cell snapshot for World Map & orbital weather overlay. */
export function getWeatherCellsSnapshot(): WeatherCellMapEntry[] {
  return fluidWeatherState.cells.map((c) => ({
    id: c.id,
    type: c.type,
    label: c.label,
    x: c.x,
    z: c.z,
    radius: c.radius,
    eyeRadius: c.eyeRadius,
    strength: c.strength,
    color: c.color,
  }));
}

export interface WeatherForecastSlot {
  readonly offsetLabel: string;
  readonly type: FluidWeatherType;
  readonly label: string;
  readonly windMph: number;
  readonly icon: string;
  readonly color: string;
}

/**
 * Projects drifting weather cells forward along their current velocities to produce
 * a 4-slot forecast strip for the World Map (Now / +30s / +60s / +120s).
 */
export function getWeatherForecastSnapshot(x: number, z: number): WeatherForecastSlot[] {
  const horizons: {sec: number; label: string}[] = [
    {sec: 0, label: 'Now'},
    {sec: 30, label: '+30s'},
    {sec: 60, label: '+60s'},
    {sec: 120, label: '+2m'},
  ];
  const st = fluidWeatherState;
  return horizons.map(({sec, label}) => {
    let domType: FluidWeatherType = 'clear';
    let domLabel = 'Clear';
    let domWeight = 0.2;
    let estWind = Math.hypot(st.baseWindX, st.baseWindZ);

    for (let i = 0; i < st.cells.length; i++) {
      const c = st.cells[i];
      let fx = c.x + c.vx * sec;
      let fz = c.z + c.vz * sec;
      if (fx > REALM_WRAP) fx -= REALM_WRAP * 2;
      if (fx < -REALM_WRAP) fx += REALM_WRAP * 2;
      if (fz > REALM_WRAP) fz -= REALM_WRAP * 2;
      if (fz < -REALM_WRAP) fz += REALM_WRAP * 2;
      const d = Math.hypot(x - fx, z - fz);
      if (d < c.radius) {
        const w = (1 - smooth01(d / c.radius)) * Math.max(0.35, c.strength);
        estWind += c.swirlSpeed * w * 0.55;
        if (w > domWeight) {
          domWeight = w;
          domType = c.type;
          domLabel = WEATHER_META[c.type].short;
        }
      }
    }
    const meta = WEATHER_META[domType];
    return {
      offsetLabel: label,
      type: domType,
      label: domLabel,
      windMph: Math.round(Math.min(14.5, estWind) * 2.23),
      icon: meta.icon,
      color: meta.color,
    };
  });
}
