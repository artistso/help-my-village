/**
 * Unified world heightfield & O(1) spatial-hash solid collision registry.
 *
 * Every static building, wall, terrace prop, brazier, lantern, tree trunk,
 * boulder, ruin pillar, waystone, rune stone, barn, pumpkin, hay bale, and
 * intact interactive crate/barrel/chest/bush registers here so NO character
 * (hero, enemies, titans, dog, kitties, allies, villagers, or chickens)
 * can clip through solid game items.
 *
 * Query strategy: 3×3 cell neighborhood gathered with epoch-stamp
 * deduplication (each collider tested exactly once even when it spans
 * multiple buckets), two relaxation passes, and adaptive re-gather if a
 * push crosses a cell boundary mid-resolve. Supports body radii up to ~5
 * (Monolith 2.7) with zero per-frame allocation. Dynamic props live in
 * their own incrementally-maintained grid.
 */

/** Playable world half-extent (1500x1500 vast seamless open-world realm!). */
export const WORLD_HALF_EXTENT = 750;

/** Effective soft containment border inside the outer retaining wall/mountain rim. */
export const WORLD_PLAYABLE_BOUND = WORLD_HALF_EXTENT - 10.0;

/** Canonical water surface elevation for Mirror Lake & Silverbrook River. */
export const WATER_LEVEL = -1.6;

export interface PlateauDef {
  readonly id: string;
  readonly name: string;
  readonly cx: number;
  readonly cz: number;
  readonly rx: number;
  readonly rz: number;
  readonly height: number;
  readonly rimColor: string;
  /** Normalized direction of the climbable ramp descending off the plateau. */
  readonly rampAngle: number;
}

/** Four distinct flat-topped mesas/plateaus with dramatic cliff edges & climbable ramps. */
export const REALM_PLATEAUS: readonly PlateauDef[] = [
  {
    id: 'plat-sunset',
    name: 'Sunset Mesa',
    cx: -225,
    cz: -135,
    rx: 56,
    rz: 46,
    height: 14.0,
    rimColor: '#fb923c',
    rampAngle: 0.65,
  },
  {
    id: 'plat-amber',
    name: 'Amber Bluff',
    cx: -145,
    cz: -245,
    rx: 52,
    rz: 42,
    height: 18.5,
    rimColor: '#fde047',
    rampAngle: 1.55,
  },
  {
    id: 'plat-emerald',
    name: 'Emerald Terrace',
    cx: -235,
    cz: 220,
    rx: 58,
    rz: 44,
    height: 11.5,
    rimColor: '#4ade80',
    rampAngle: -0.78,
  },
  {
    id: 'plat-starlight',
    name: 'Starlight Ridge',
    cx: 268,
    cz: -180,
    rx: 52,
    rz: 48,
    height: 16.0,
    rimColor: '#c084fc',
    rampAngle: 2.9,
  },
];

/** Sunken scenic alpine lake fed by Silverbrook River. */
export const MIRROR_LAKE = {
  name: 'Mirror Lake',
  cx: 158,
  cz: 142,
  rx: 52,
  rz: 40,
  bedDepth: -6.2,
  waterLevel: WATER_LEVEL,
} as const;

/** Briarhearth Links: Scenic 3-Hole Playable Golf Course (`x: [-150..-34], z: [174..266]`). */
export const GOLF_COURSE_BOUNDS = {
  name: 'Briarhearth Links',
  cx: -92,
  cz: 218,
  minX: -152,
  maxX: -36,
  minZ: 174,
  maxZ: 266,
  elevation: 0.25,
} as const;

/** Winding river channel running from NW/NE highlands -> Mirror Lake -> South valley. */
export const SILVERBROOK_RIVER = {
  name: 'Silverbrook River',
  minZ: -380,
  maxZ: 390,
  halfWidth: 9.5,
  bankMargin: 10.5,
  bedDepth: -4.4,
} as const;

/** Center X of the winding Silverbrook River at world Z. */
export function getSilverbrookRiverX(z: number): number {
  return 158 + Math.sin(z * 0.014 + 0.35) * 28 + Math.cos(z * 0.007) * 14;
}

/** Wooden & stone bridges spanning safely across Silverbrook River (walkable & rideable!). */
export const SILVERBROOK_BRIDGES: readonly {
  readonly id: string;
  readonly z: number;
  readonly halfLenZ: number;
  readonly kind: 'wood' | 'stone';
}[] = [
  {id: 'br-east-hwy', z: -1.5, halfLenZ: 5.5, kind: 'wood'},
  {id: 'br-north-trail', z: -165, halfLenZ: 5.0, kind: 'wood'},
  {id: 'br-south-ring', z: 317, halfLenZ: 8.0, kind: 'stone'},
];

function smooth01(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

/** Evaluates natural flat-topped plateau contribution including a gentle climbable ramp. */
function evalPlateauHeight(p: PlateauDef, x: number, z: number): number {
  const dx = x - p.cx;
  const dz = z - p.cz;
  const nx = dx / p.rx;
  const nz = dz / p.rz;
  const d = Math.hypot(nx, nz);
  if (d >= 1.55) return 0;

  // Angular proximity to the climbable ramp side
  const ang = Math.atan2(dz, dx);
  let dAng = Math.abs(ang - p.rampAngle);
  if (dAng > Math.PI) dAng = Math.PI * 2 - dAng;
  const onRamp = 1 - smooth01((dAng - 0.16) / 0.24);

  if (d <= 0.78) return p.height;
  // Steep rocky cliff face normally (0.78..1.04), extended gentle slope on ramp (0.78..1.52)
  const outer = 1.04 + onRamp * 0.48;
  const blend = 1 - smooth01((d - 0.78) / Math.max(0.18, outer - 0.78));
  return p.height * blend;
}

/** Signed carve strength for Silverbrook River & Mirror Lake (1 = deep center, 0 = outside). */
function evalLakeCarve(x: number, z: number): number {
  const d = Math.hypot((x - MIRROR_LAKE.cx) / MIRROR_LAKE.rx, (z - MIRROR_LAKE.cz) / MIRROR_LAKE.rz);
  if (d >= 1.38) return 0;
  return 1 - smooth01((d - 0.52) / 0.86);
}

function evalRiverCarve(x: number, z: number): number {
  if (z < SILVERBROOK_RIVER.minZ - 24 || z > SILVERBROOK_RIVER.maxZ + 24) return 0;
  const rcx = getSilverbrookRiverX(z);
  const dx = Math.abs(x - rcx);
  const outer = SILVERBROOK_RIVER.halfWidth + SILVERBROOK_RIVER.bankMargin;
  if (dx >= outer) return 0;
  const zEndFade =
    z < SILVERBROOK_RIVER.minZ
      ? 1 - smooth01((SILVERBROOK_RIVER.minZ - z) / 24)
      : z > SILVERBROOK_RIVER.maxZ
        ? 1 - smooth01((z - SILVERBROOK_RIVER.maxZ) / 24)
        : 1;
  return (1 - smooth01((dx - 4.0) / (outer - 4.0))) * zEndFade;
}

export interface CircleColliderDef {
  id?: string;
  x: number;
  z: number;
  r: number;
  tag?: 'static' | 'scatter' | 'dynamic';
}

export interface BoxColliderDef {
  id?: string;
  x: number;
  z: number;
  /** Half-width along local X axis. */
  hw: number;
  /** Half-depth along local Z axis. */
  hd: number;
  /** Rotation around +Y in radians (matching Three.js mesh rotation.y). */
  ry?: number;
  tag?: 'static' | 'dynamic';
}

/**
 * Single source of truth for TRUE 3D real-world terrain elevation across the 1500x1500 realm:
 * - Strictly flat interior sub-realms (z > 880) & central Briarhearth Square
 * - High rolling hills & ridges (+12m..+28m) and deep sunken valleys (-4.8m)
 * - 4 distinct flat-topped rocky Plateaus with climbable ramps (Sunset Mesa, Amber Bluff, Emerald Terrace, Starlight Ridge)
 * - Carved winding Silverbrook River (-4.4m bed) flowing into sunken Mirror Lake (-6.2m bed, water at -1.6m)
 * - Smoothly graded pads for all 5 outer villages, 4 racing tracks, Cluckshire & Redwood Hollow
 */
/**
 * Pure ground & riverbed heightfield WITHOUT bridge/pier deck lifts.
 * Used by the 3D terrain mesh so water canyons & lake basins flow cleanly UNDER bridges and piers!
 */
export function getTerrainBedHeight(x: number, z: number): number {
  // 0. Interior sub-realms (Cottage, Cave, Mill, Crypt, Redwood Hollow) stay strictly flat!
  if (z > 880) return 0;

  // 1. Apothecary curved stone terrace (Briarhearth Square)
  const dx = (x - 6.6) / 1.15;
  const dz = (z - -3.6) / 0.9;
  const d = Math.hypot(dx, dz);
  if (d <= 3.35) return 0.96;
  if (d < 5.75) {
    const t = 1 - (d - 3.35) / 2.4;
    return Math.max(0, Math.min(0.96, t * 0.96));
  }

  // 2. Raised Old Mill overlook platform (east)
  if (x > 22.8 && x < 31.4 && z > 2.8 && z < 8.4) {
    if (x < 25.0) {
      return ((x - 22.8) / 2.2) * 0.92;
    }
    return 0.92;
  }

  // 3. Southern Pumpkin Hollow raised harvest terrace
  const pd = Math.hypot(x, z - 56);
  if (pd <= 9.6) return 0.7;
  if (pd < 11.4) return ((11.4 - pd) / 1.8) * 0.7;

  // 4. Northern Highland Bastion terrace
  if (Math.abs(x) < 12.8 && z < -51 && z > -65) {
    if (z > -52.8) return ((-51 - z) / 1.8) * 0.84;
    return 0.84;
  }

  // 5. Inner Frontier Sanctuary pads
  const citadelDist = Math.hypot(x, z + 124);
  if (citadelDist <= 15.0) return 1.15;
  if (citadelDist < 20.0) return ((20.0 - citadelDist) / 5.0) * 1.15;

  const deepwoodDist = Math.hypot(x + 124, z);
  if (deepwoodDist <= 14.0) return 0.55;
  if (deepwoodDist < 19.0) return ((19.0 - deepwoodDist) / 5.0) * 0.55;

  const sunhavenDist = Math.hypot(x, z - 124);
  if (sunhavenDist <= 14.0) return 0.6;
  if (sunhavenDist < 19.0) return ((19.0 - sunhavenDist) / 5.0) * 0.6;

  // 6. Compute natural hills, valleys, and plateaus first, then flatten protected pads!
  const distFromCenter = Math.hypot(x, z);

  // Rolling real-world hills (high ridges up to +26m) & sunken valleys (down to -4.6m)
  const wildMask = smooth01((distFromCenter - 40) / 85);
  const hillMacro =
    Math.sin(x * 0.011 + 0.5) * Math.cos(z * 0.01 - 0.3) * 10.5 +
    Math.sin((x - z) * 0.0085 + 1.2) * 7.5;
  const hillDetail =
    Math.sin(x * 0.027 - 0.8) * Math.sin(z * 0.024 + 0.9) * 3.2 +
    Math.cos((x + z) * 0.019) * 2.4;
  // Extra dramatic far-outer mountain foothills near realm perimeter
  const rimRise = smooth01((distFromCenter - 360) / 260) * 16.0;
  let h = (hillMacro + hillDetail + 2.2) * wildMask + rimRise;
  // Clamp natural dry valleys above water except where river/lake carve below!
  if (h < -1.2) h = -1.2 - (Math.abs(h) - 1.2) * 0.25;
  h = Math.max(-2.6, Math.min(34.0, h));

  // Blend in the 4 distinct flat-topped rocky Plateaus!
  for (const plat of REALM_PLATEAUS) {
    const ph = evalPlateauHeight(plat, x, z);
    if (ph > 0.01) {
      h = Math.max(h, ph);
    }
  }

  // Smoothly flatten protected village plazas, racing tracks, Cluckshire, Redwood base & square
  const flatPads: [number, number, number, number, number][] = [
    // [cx, cz, innerR, outerR, targetHeight]
    [0, 0, 20, 42, 0.0], // Briarhearth Square
    [34, -74, 15, 29, 0.0], // Giant Redwood Hollow mound base
    [-78, -68, 42, 62, 0.0], // Amberwood Dirt Rally oval
    [82, -64, 38, 56, 0.0], // Sunken Bog Mud oval
    [0, -212, 50, 72, 2.2], // Frostspire Snow Drift alpine oval!
    [-180, 140, 30, 48, 0.0], // Cluckshire Meadow sanctuary
    [124, -2, 16, 28, 0.0], // Starlight Harbor
    // Five outer villages at distinct scenic elevations!
    [-320, -30, 26, 48, 4.2], // Oakhaven Hamlet (forested bluff)
    [330, 28, 26, 48, 0.65], // Millbrook Crossing (low river valley)
    [-24, 340, 28, 52, 1.8], // Amberfield Farmstead (sunny plain)
    [18, -360, 28, 54, 11.2], // Frostspire Hold (high snowy plateau!)
    [420, -360, 28, 54, 9.8], // Starfall Crossing (high starlit ridge!)
  ];

  for (const [fx, fz, innerR, outerR, targetH] of flatPads) {
    const fd = Math.hypot(x - fx, z - fz);
    if (fd <= innerR) {
      h = targetH;
      break;
    }
    if (fd < outerR) {
      const k = 1 - smooth01((fd - innerR) / (outerR - innerR));
      h = h * (1 - k) + targetH * k;
    }
  }

  // Gently sculpted rolling pad for Briarhearth Links 3-Hole Golf Course!
  {
    const g = GOLF_COURSE_BOUNDS;
    const dxG = Math.max(0, g.minX - x, x - g.maxX);
    const dzG = Math.max(0, g.minZ - z, z - g.maxZ);
    const dOut = Math.hypot(dxG, dzG);
    if (dOut < 20) {
      const golfRoll =
        g.elevation +
        Math.sin((x - g.cx) * 0.06) * Math.cos((z - g.cz) * 0.06) * 0.22;
      const kG = dOut <= 0 ? 1 : 1 - smooth01(dOut / 20);
      h = h * (1 - kG) + golfRoll * kG;
    }
  }

  // Keep the 168m Drag Strip (`x=18, z=10..186`) crisp & flat for drag races!
  if (Math.abs(x - 18) < 22 && z > -2 && z < 198) {
    const dxD = Math.abs(x - 18);
    const kX = dxD <= 10.5 ? 1 : 1 - smooth01((dxD - 10.5) / 11.5);
    const kZ =
      z >= 10 && z <= 186
        ? 1
        : z < 10
          ? 1 - smooth01((10 - z) / 12)
          : 1 - smooth01((z - 186) / 12);
    const kD = kX * kZ;
    h = h * (1 - kD) + 0.0 * kD;
  }

  // Gently grade cardinal highways so roads flow smoothly without cliff walls
  const hwyX = Math.abs(x);
  const hwyZ = Math.abs(z);
  if (hwyX < 18 || hwyZ < 18) {
    const minDist = Math.min(hwyX, hwyZ);
    const kR = minDist <= 7 ? 0.85 : (1 - smooth01((minDist - 7) / 11)) * 0.85;
    h = h * (1 - kR * 0.72);
  }

  // Carve winding Silverbrook River canyon & deep sunken Mirror Lake basin!
  const riverC = evalRiverCarve(x, z);
  const lakeC = evalLakeCarve(x, z);
  const waterCarve = Math.max(riverC, lakeC);
  if (waterCarve > 0.001) {
    const bedTarget = lakeC >= riverC ? MIRROR_LAKE.bedDepth : SILVERBROOK_RIVER.bedDepth;
    // Carve smoothly down from surrounding terrain into deep basin below WATER_LEVEL
    const shoreT = smooth01(waterCarve);
    h = h * (1 - shoreT) + bedTarget * shoreT;
  }

  return h;
}

/**
 * Walkable ground height including Silverbrook River bridges & Mirror Lake dock pier!
 * Drives hero, horses, gnomes, kitties, dog, villagers, chickens & slope tilt 1:1.
 */
export function getGroundHeight(x: number, z: number): number {
  const h = getTerrainBedHeight(x, z);
  if (z > 880) return h;

  for (const br of SILVERBROOK_BRIDGES) {
    if (Math.abs(z - br.z) <= br.halfLenZ) {
      const rcx = getSilverbrookRiverX(br.z);
      if (Math.abs(x - rcx) <= SILVERBROOK_RIVER.halfWidth + 7.5) {
        return Math.max(h, 0.65);
      }
    }
  }
  if (x >= 94 && x <= 122 && z >= 139.6 && z <= 144.4) {
    return Math.max(h, -0.24);
  }
  return h;
}

/** Mill Creek impassable channel bounds exported for debug visualization. */
export const CREEK_CHANNEL = {
  minX: 23.65,
  maxX: 28.75,
  maxAbsZ: 47.6,
} as const;

/** Returns true when `(x, z)` sits inside any deep water channel (Mill Creek, Mirror Lake, or Silverbrook River). */
function isInDeepCreek(x: number, z: number): boolean {
  // 1. Original Mill Creek beside Briarhearth Square
  if (
    Math.abs(z) <= CREEK_CHANNEL.maxAbsZ &&
    x > CREEK_CHANNEL.minX &&
    x < CREEK_CHANNEL.maxX
  ) {
    if (z >= -3.8 && z <= 0.8) return false; // east highway wood bridge
    if (z >= 31.4 && z <= 36.6) return false; // outer ring stone bridge
    if (x > 22.8 && x < 31.4 && z > 2.8 && z < 8.4) return false; // mill overlook
    return true;
  }

  // 2. Skip water containment on interior sub-realms
  if (z > 880) return false;

  // 3. Silverbrook River Bridges are completely walkable/rideable!
  for (const br of SILVERBROOK_BRIDGES) {
    if (Math.abs(z - br.z) <= br.halfLenZ) {
      const rcx = getSilverbrookRiverX(br.z);
      if (Math.abs(x - rcx) <= SILVERBROOK_RIVER.halfWidth + 4.0) return false;
    }
  }

  // 4. Mirror Lake wooden dock pier (`x=92..118, z=138..146`) is walkable!
  if (x >= 90 && x <= 122 && z >= 137 && z <= 147) return false;

  // 5. Block entry into deep submerged water (`groundHeight < WATER_LEVEL - 0.35`)
  const ground = getGroundHeight(x, z);
  if (ground < WATER_LEVEL - 0.35) {
    return evalLakeCarve(x, z) > 0.25 || evalRiverCarve(x, z) > 0.25;
  }

  return false;
}

/** Returns true when `(x, z)` sits over Mirror Lake or Silverbrook River (used for scatter clear zones). */
export function isInWaterBody(x: number, z: number, margin = 0): boolean {
  const lD = Math.hypot(
    (x - MIRROR_LAKE.cx) / (MIRROR_LAKE.rx + margin),
    (z - MIRROR_LAKE.cz) / (MIRROR_LAKE.rz + margin),
  );
  if (lD < 1.0) return true;
  if (z >= SILVERBROOK_RIVER.minZ - margin && z <= SILVERBROOK_RIVER.maxZ + margin) {
    const rcx = getSilverbrookRiverX(z);
    if (Math.abs(x - rcx) < SILVERBROOK_RIVER.halfWidth + margin) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Fast Spatial-Hash Grid (cellSize = 12) for O(1) character collision queries
// ---------------------------------------------------------------------------

const CELL_SIZE = 12;
const STATIC_MARGIN = 1.5;
const SCATTER_MARGIN = 1.2;
const DYNAMIC_MARGIN = 1.5;

/** Internal bucket entry. `stamp` deduplicates colliders spanning cells. */
interface CircleEntry {
  c: CircleColliderDef;
  stamp: number;
}
interface BoxEntry {
  b: BoxColliderDef;
  stamp: number;
}
interface StaticBucket {
  circles: CircleEntry[];
  boxes: BoxEntry[];
}

const staticCircles: CircleColliderDef[] = [];
const staticBoxes: BoxColliderDef[] = [];
const scatterCircles: CircleColliderDef[] = [];

const staticGrid = new Map<number, StaticBucket>();
const scatterGrid = new Map<number, CircleEntry[]>();
const dynamicGrid = new Map<number, CircleEntry[]>();
const dynamicById = new Map<string, CircleEntry>();

function cellKey(cx: number, cz: number): number {
  return (cx + 512) * 1024 + (cz + 512);
}

function isValidCircle(c: CircleColliderDef): boolean {
  return Number.isFinite(c.x) && Number.isFinite(c.z) && Number.isFinite(c.r) && c.r > 0;
}

function isValidBox(b: BoxColliderDef): boolean {
  return (
    Number.isFinite(b.x) &&
    Number.isFinite(b.z) &&
    Number.isFinite(b.hw) &&
    Number.isFinite(b.hd) &&
    b.hw > 0 &&
    b.hd > 0 &&
    (b.ry === undefined || Number.isFinite(b.ry))
  );
}

function insertCircleEntry(
  grid: Map<number, CircleEntry[]>,
  entry: CircleEntry,
  margin: number,
): void {
  const c = entry.c;
  const minX = Math.floor((c.x - c.r - margin) / CELL_SIZE);
  const maxX = Math.floor((c.x + c.r + margin) / CELL_SIZE);
  const minZ = Math.floor((c.z - c.r - margin) / CELL_SIZE);
  const maxZ = Math.floor((c.z + c.r + margin) / CELL_SIZE);
  for (let cx = minX; cx <= maxX; cx++) {
    for (let cz = minZ; cz <= maxZ; cz++) {
      const k = cellKey(cx, cz);
      let bucket = grid.get(k);
      if (!bucket) {
        bucket = [];
        grid.set(k, bucket);
      }
      bucket.push(entry);
    }
  }
}

function removeCircleEntry(
  grid: Map<number, CircleEntry[]>,
  entry: CircleEntry,
  margin: number,
): void {
  const c = entry.c;
  const minX = Math.floor((c.x - c.r - margin) / CELL_SIZE);
  const maxX = Math.floor((c.x + c.r + margin) / CELL_SIZE);
  const minZ = Math.floor((c.z - c.r - margin) / CELL_SIZE);
  const maxZ = Math.floor((c.z + c.r + margin) / CELL_SIZE);
  for (let cx = minX; cx <= maxX; cx++) {
    for (let cz = minZ; cz <= maxZ; cz++) {
      const k = cellKey(cx, cz);
      const bucket = grid.get(k);
      if (!bucket) continue;
      const idx = bucket.indexOf(entry);
      if (idx >= 0) {
        bucket[idx] = bucket[bucket.length - 1];
        bucket.pop();
        if (bucket.length === 0) grid.delete(k);
      }
    }
  }
}

function addStaticCircle(c: CircleColliderDef): void {
  const minX = Math.floor((c.x - c.r - STATIC_MARGIN) / CELL_SIZE);
  const maxX = Math.floor((c.x + c.r + STATIC_MARGIN) / CELL_SIZE);
  const minZ = Math.floor((c.z - c.r - STATIC_MARGIN) / CELL_SIZE);
  const maxZ = Math.floor((c.z + c.r + STATIC_MARGIN) / CELL_SIZE);
  const entry: CircleEntry = {c, stamp: 0};
  for (let cx = minX; cx <= maxX; cx++) {
    for (let cz = minZ; cz <= maxZ; cz++) {
      const k = cellKey(cx, cz);
      let bucket = staticGrid.get(k);
      if (!bucket) {
        bucket = {circles: [], boxes: []};
        staticGrid.set(k, bucket);
      }
      bucket.circles.push(entry);
    }
  }
}

function addStaticBox(b: BoxColliderDef): void {
  const boundR = Math.hypot(b.hw, b.hd) + STATIC_MARGIN;
  const minX = Math.floor((b.x - boundR) / CELL_SIZE);
  const maxX = Math.floor((b.x + boundR) / CELL_SIZE);
  const minZ = Math.floor((b.z - boundR) / CELL_SIZE);
  const maxZ = Math.floor((b.z + boundR) / CELL_SIZE);
  const entry: BoxEntry = {b, stamp: 0};
  for (let cx = minX; cx <= maxX; cx++) {
    for (let cz = minZ; cz <= maxZ; cz++) {
      const k = cellKey(cx, cz);
      let bucket = staticGrid.get(k);
      if (!bucket) {
        bucket = {circles: [], boxes: []};
        staticGrid.set(k, bucket);
      }
      bucket.boxes.push(entry);
    }
  }
}

/** Replaces the static architecture/prop colliders and rebuilds the static grid.
 *  Defs are snapshot-copied and validated; invalid entries are rejected so a
 *  malformed collider can never poison a bucket. */
export function setStaticWorldColliders(
  circles: readonly CircleColliderDef[],
  boxes: readonly BoxColliderDef[],
): void {
  staticCircles.length = 0;
  staticBoxes.length = 0;
  staticGrid.clear();
  for (const c of circles) {
    if (!isValidCircle(c)) continue;
    const copy: CircleColliderDef = {...c};
    staticCircles.push(copy);
    addStaticCircle(copy);
  }
  for (const b of boxes) {
    if (!isValidBox(b)) continue;
    const copy: BoxColliderDef = {...b};
    staticBoxes.push(copy);
    addStaticBox(copy);
  }
}

/** Registers instanced trees, boulders, lanterns, and frontier ruins into the fast grid. */
export function setScatterColliders(circles: readonly CircleColliderDef[]): void {
  scatterCircles.length = 0;
  scatterGrid.clear();
  for (const c of circles) {
    if (!isValidCircle(c)) continue;
    const copy: CircleColliderDef = {...c};
    scatterCircles.push(copy);
    insertCircleEntry(scatterGrid, {c: copy, stamp: 0}, SCATTER_MARGIN);
  }
}

/** Upserts a single dynamic solid prop (e.g., unbroken crate, unopened chest, berry bush).
 *  Incrementally maintained in the dynamic grid — moves re-bucket in O(cells). */
export function setDynamicCollider(id: string, x: number, z: number, r: number): void {
  if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(r) || r <= 0) return;
  const existing = dynamicById.get(id);
  if (existing) {
    if (existing.c.x === x && existing.c.z === z && existing.c.r === r) return;
    removeCircleEntry(dynamicGrid, existing, DYNAMIC_MARGIN);
    existing.c.x = x;
    existing.c.z = z;
    existing.c.r = r;
    insertCircleEntry(dynamicGrid, existing, DYNAMIC_MARGIN);
    return;
  }
  const entry: CircleEntry = {c: {id, x, z, r, tag: 'dynamic'}, stamp: 0};
  dynamicById.set(id, entry);
  insertCircleEntry(dynamicGrid, entry, DYNAMIC_MARGIN);
}

/** Removes a dynamic solid prop when broken, opened, or harvested. */
export function removeDynamicCollider(id: string): void {
  const entry = dynamicById.get(id);
  if (!entry) return;
  removeCircleEntry(dynamicGrid, entry, DYNAMIC_MARGIN);
  dynamicById.delete(id);
}

/** Clears dynamic colliders on run/act restart. */
export function clearDynamicColliders(): void {
  dynamicById.clear();
  dynamicGrid.clear();
}

/** Removes dynamic colliders sharing a prefix (e.g. 'crate-', 'chest-'). */
export function clearDynamicCollidersByPrefix(prefix: string): void {
  for (const [key, entry] of Array.from(dynamicById.entries())) {
    if (key.startsWith(prefix)) {
      removeCircleEntry(dynamicGrid, entry, DYNAMIC_MARGIN);
      dynamicById.delete(key);
    }
  }
}

export interface CollisionOut {
  x: number;
  z: number;
  collided: boolean;
}

/** Fresh output record for callers that need independent results. */
export function createCollisionOut(): CollisionOut {
  return {x: 0, z: 0, collided: false};
}

/** Reusable output object for zero-GC per-frame collision calls. */
const _colOut: CollisionOut = createCollisionOut();

/** Shared push-result scratch. Single-threaded; consumed immediately by the
 *  caller before the next invocation — never retained. */
const _push = {x: 0, z: 0, hit: false};

function pushOutOfCircle(
  px: number,
  pz: number,
  radius: number,
  cx: number,
  cz: number,
  cr: number,
): typeof _push {
  const dx = px - cx;
  const dz = pz - cz;
  const minD = radius + cr;
  const distSq = dx * dx + dz * dz;
  if (distSq >= minD * minD) {
    _push.x = px;
    _push.z = pz;
    _push.hit = false;
    return _push;
  }
  const dist = Math.sqrt(distSq);
  if (dist > 0.0005) {
    _push.x = cx + (dx / dist) * minD;
    _push.z = cz + (dz / dist) * minD;
  } else {
    _push.x = cx + minD;
    _push.z = cz;
  }
  _push.hit = true;
  return _push;
}

function pushOutOfBox(
  px: number,
  pz: number,
  radius: number,
  b: BoxColliderDef,
): typeof _push {
  const ry = b.ry ?? 0;
  const cos = Math.cos(ry);
  const sin = Math.sin(ry);
  // Transform point into box local space (inverse Three.js +Y rotation)
  const relX = px - b.x;
  const relZ = pz - b.z;
  const lx = relX * cos - relZ * sin;
  const lz = relX * sin + relZ * cos;

  const clampedX = Math.max(-b.hw, Math.min(b.hw, lx));
  const clampedZ = Math.max(-b.hd, Math.min(b.hd, lz));
  const dx = lx - clampedX;
  const dz = lz - clampedZ;
  const distSq = dx * dx + dz * dz;
  if (distSq >= radius * radius) {
    _push.x = px;
    _push.z = pz;
    _push.hit = false;
    return _push;
  }

  let pushLx = lx;
  let pushLz = lz;
  if (distSq > 0.00001) {
    const dist = Math.sqrt(distSq);
    pushLx = clampedX + (dx / dist) * radius;
    pushLz = clampedZ + (dz / dist) * radius;
  } else {
    // Center is inside box — push out along shallowest axis
    const penX = b.hw - Math.abs(lx);
    const penZ = b.hd - Math.abs(lz);
    if (penX < penZ) {
      pushLx = (lx >= 0 ? 1 : -1) * (b.hw + radius);
    } else {
      pushLz = (lz >= 0 ? 1 : -1) * (b.hd + radius);
    }
  }

  // Transform back into world space (forward Three.js +Y rotation)
  _push.x = b.x + pushLx * cos + pushLz * sin;
  _push.z = b.z - pushLx * sin + pushLz * cos;
  _push.hit = true;
  return _push;
}

// ---------------------------------------------------------------------------
// Zero-allocation neighborhood gather with epoch-stamp deduplication
// ---------------------------------------------------------------------------

let queryStamp = 0;
let gatherCx = 0;
let gatherCz = 0;
const gatheredCircles: CircleColliderDef[] = [];
const gatheredBoxes: BoxColliderDef[] = [];
const gatheredScatter: CircleColliderDef[] = [];
const gatheredDynamic: CircleColliderDef[] = [];

function resetAllStamps(): void {
  for (const bucket of staticGrid.values()) {
    for (const e of bucket.circles) e.stamp = 0;
    for (const e of bucket.boxes) e.stamp = 0;
  }
  for (const bucket of scatterGrid.values()) {
    for (const e of bucket) e.stamp = 0;
  }
  for (const bucket of dynamicGrid.values()) {
    for (const e of bucket) e.stamp = 0;
  }
}

/** Collects every collider reachable from the 3×3 cell neighborhood around
 *  (px, pz). 12-unit cells guarantee coverage for body radii up to ~5 plus
 *  relaxation pushes — the Monolith (2.7) can no longer straddle a cell
 *  seam and miss a trunk registered only in the neighboring bucket. */
function gatherCandidates(
  px: number,
  pz: number,
  ignoreScatter: boolean,
  ignoreDynamic: boolean,
  ignoreDynamicId: string | undefined,
): void {
  queryStamp++;
  if (queryStamp > 0x3fffffff) {
    queryStamp = 1;
    resetAllStamps();
  }
  gatheredCircles.length = 0;
  gatheredBoxes.length = 0;
  gatheredScatter.length = 0;
  gatheredDynamic.length = 0;

  const cx = Math.floor(px / CELL_SIZE);
  const cz = Math.floor(pz / CELL_SIZE);
  gatherCx = cx;
  gatherCz = cz;
  for (let ox = -1; ox <= 1; ox++) {
    for (let oz = -1; oz <= 1; oz++) {
      const k = cellKey(cx + ox, cz + oz);

      const sb = staticGrid.get(k);
      if (sb) {
        for (let i = 0; i < sb.circles.length; i++) {
          const e = sb.circles[i];
          if (e.stamp !== queryStamp) {
            e.stamp = queryStamp;
            gatheredCircles.push(e.c);
          }
        }
        for (let i = 0; i < sb.boxes.length; i++) {
          const e = sb.boxes[i];
          if (e.stamp !== queryStamp) {
            e.stamp = queryStamp;
            gatheredBoxes.push(e.b);
          }
        }
      }

      if (!ignoreScatter) {
        const scb = scatterGrid.get(k);
        if (scb) {
          for (let i = 0; i < scb.length; i++) {
            const e = scb[i];
            if (e.stamp !== queryStamp) {
              e.stamp = queryStamp;
              gatheredScatter.push(e.c);
            }
          }
        }
      }

      if (!ignoreDynamic) {
        const db = dynamicGrid.get(k);
        if (db) {
          for (let i = 0; i < db.length; i++) {
            const e = db[i];
            if (e.stamp !== queryStamp) {
              e.stamp = queryStamp;
              if (ignoreDynamicId && e.c.id === ignoreDynamicId) continue;
              gatheredDynamic.push(e.c);
            }
          }
        }
      }
    }
  }
}

/**
 * Resolves solid world collisions for ANY character (hero, enemies, titans,
 * dog, kitties, allies, villagers, chickens) in O(1) using the spatial hash.
 *
 * Gathers the 3×3 neighborhood, performs two relaxation passes so tight
 * corners (e.g., wall + crate) never push a character through one collider
 * into another, and re-gathers if a push crosses a cell boundary mid-resolve.
 */
export function resolveWorldCollision(
  x: number,
  z: number,
  radius: number,
  options?: {
    ignoreDynamic?: boolean;
    ignoreCreek?: boolean;
    ignoreScatter?: boolean;
    ignoreDynamicId?: string;
    out?: CollisionOut;
  },
): CollisionOut {
  const out = options?.out ?? _colOut;
  const r = Number.isFinite(radius) && radius > 0 ? radius : 0.5;
  const inX = Number.isFinite(x) ? x : 0;
  const inZ = Number.isFinite(z) ? z : 0;

  // Radius-aware containment: hero baseline (0.52) unchanged; larger bodies
  // (giant elites, the 2.7-radius Monolith) pulled in so they cannot extend
  // past the outer retaining wall.
  const bound = WORLD_PLAYABLE_BOUND - Math.max(0, r - 0.52);
  let px = Math.max(-bound, Math.min(bound, inX));
  let pz = Math.max(-bound, Math.min(bound, inZ));
  let collided = px !== x || pz !== z;

  const ignoreScatter = options?.ignoreScatter ?? false;
  const ignoreDynamic = options?.ignoreDynamic ?? false;
  const ignoreDynamicId = options?.ignoreDynamicId;

  gatherCandidates(px, pz, ignoreScatter, ignoreDynamic, ignoreDynamicId);

  const passes = 2;
  for (let pass = 0; pass < passes; pass++) {
    // 1. Static circles (wells, braziers, shrines, pumpkins, tree landmarks, etc.)
    for (let i = 0; i < gatheredCircles.length; i++) {
      const c = gatheredCircles[i];
      const res = pushOutOfCircle(px, pz, r, c.x, c.z, c.r);
      if (res.hit) {
        px = res.x;
        pz = res.z;
        collided = true;
      }
    }

    // 2. Static oriented boxes (cottages, tavern, stalls, walls, fences, barn, towers)
    for (let i = 0; i < gatheredBoxes.length; i++) {
      const res = pushOutOfBox(px, pz, r, gatheredBoxes[i]);
      if (res.hit) {
        px = res.x;
        pz = res.z;
        collided = true;
      }
    }

    // 3. Instanced scatter (360 tree trunks, 115 boulders, 28 lanterns, ruin pillars)
    for (let i = 0; i < gatheredScatter.length; i++) {
      const c = gatheredScatter[i];
      const res = pushOutOfCircle(px, pz, r, c.x, c.z, c.r);
      if (res.hit) {
        px = res.x;
        pz = res.z;
        collided = true;
      }
    }

    // 4. Active dynamic props (unbroken crates, barrels, unopened chests, berry bushes)
    for (let i = 0; i < gatheredDynamic.length; i++) {
      const c = gatheredDynamic[i];
      // Quick reject before sqrt
      if (Math.abs(px - c.x) > c.r + r + 0.01) continue;
      if (Math.abs(pz - c.z) > c.r + r + 0.01) continue;
      const res = pushOutOfCircle(px, pz, r, c.x, c.z, c.r);
      if (res.hit) {
        px = res.x;
        pz = res.z;
        collided = true;
      }
    }

    // 5. Water banks: push cleanly out of whichever water body (Mill Creek, Silverbrook River, or Mirror Lake) overlaps!
    if (!options?.ignoreCreek && isInDeepCreek(px, pz)) {
      if (
        Math.abs(pz) <= CREEK_CHANNEL.maxAbsZ &&
        px > CREEK_CHANNEL.minX &&
        px < CREEK_CHANNEL.maxX
      ) {
        const leftBank = 23.65 - r;
        const rightBank = 28.75 + r;
        px = Math.abs(px - leftBank) < Math.abs(px - rightBank) ? leftBank : rightBank;
      } else if (evalLakeCarve(px, pz) >= evalRiverCarve(px, pz)) {
        const ldx = px - MIRROR_LAKE.cx;
        const ldz = pz - MIRROR_LAKE.cz;
        const lNorm = Math.hypot(ldx / MIRROR_LAKE.rx, ldz / MIRROR_LAKE.rz) || 0.001;
        const scale = 1.04 / lNorm;
        px = MIRROR_LAKE.cx + ldx * scale;
        pz = MIRROR_LAKE.cz + ldz * scale;
      } else {
        const rcx = getSilverbrookRiverX(pz);
        const bankOff = SILVERBROOK_RIVER.halfWidth + r + 0.5;
        px = px < rcx ? rcx - bankOff : rcx + bankOff;
      }
      collided = true;
    }

    // Re-clamp outer boundary after push-outs
    if (px < -bound) {
      px = -bound;
      collided = true;
    } else if (px > bound) {
      px = bound;
      collided = true;
    }
    if (pz < -bound) {
      pz = -bound;
      collided = true;
    } else if (pz > bound) {
      pz = bound;
      collided = true;
    }

    // Revision B: a deep inside-box push or creek bank snap can displace the
    // body across a cell boundary; re-gather around the new cell so the next
    // pass tests the colliders actually reachable from the resolved position.
    if (
      pass + 1 < passes &&
      (Math.floor(px / CELL_SIZE) !== gatherCx ||
        Math.floor(pz / CELL_SIZE) !== gatherCz)
    ) {
      gatherCandidates(px, pz, ignoreScatter, ignoreDynamic, ignoreDynamicId);
    }
  }

  out.x = px;
  out.z = pz;
  out.collided = collided;
  return out;
}

/** Reusable walkability probe — zero allocation per spawn-placement query. */
const _walkProbe: CollisionOut = createCollisionOut();
const _walkOptions = {out: _walkProbe};

/**
 * Checks whether a single `(x, z)` placement point is clear of all static
 * buildings, roads/creek, and obstacles (handy for spawning random events/chests).
 */
export function isPositionWalkable(x: number, z: number, radius = 0.6): boolean {
  resolveWorldCollision(x, z, radius, _walkOptions);
  return !_walkProbe.collided;
}

/**
 * Fast read-only check for ranged projectiles — ignores the creek water channel
 * so bolts fly cleanly over the river while still shattering on solid walls,
 * buildings, boulders, tree trunks, and intact crates.
 */
const _projProbe: CollisionOut = createCollisionOut();
const _projOptions = {ignoreCreek: true, out: _projProbe};

export function isProjectileBlocked(x: number, z: number, radius = 0.16): boolean {
  resolveWorldCollision(x, z, radius, _projOptions);
  return _projProbe.collided;
}

/**
 * Finds a genuinely open walkable `(x, z)` spot near `(x, z)` using a compact
 * golden-angle spiral probe — prevents spawns from popping onto walls or trees.
 */
const _spawnOut: CollisionOut = createCollisionOut();

export function findNearestWalkable(
  x: number,
  z: number,
  radius = 0.72,
  maxRingSteps = 10,
  out: CollisionOut = _spawnOut,
): CollisionOut {
  if (isPositionWalkable(x, z, radius)) {
    out.x = x;
    out.z = z;
    out.collided = false;
    return out;
  }
  const goldenAngle = 2.3999632;
  for (let i = 1; i <= maxRingSteps; i++) {
    const dist = 1.15 * Math.sqrt(i);
    const ang = i * goldenAngle;
    const tx = x + Math.cos(ang) * dist;
    const tz = z + Math.sin(ang) * dist;
    if (isPositionWalkable(tx, tz, radius)) {
      out.x = tx;
      out.z = tz;
      out.collided = false;
      return out;
    }
  }
  // Fallback: push directly out of whatever overlaps (x, z)
  resolveWorldCollision(x, z, radius, {out});
  return out;
}

/** Read-only snapshot of registered colliders for the 3D Timeline debug view. */
export interface DebugColliderSnapshot {
  staticCircles: readonly CircleColliderDef[];
  staticBoxes: readonly BoxColliderDef[];
  scatterCircles: readonly CircleColliderDef[];
  dynamicCircles: CircleColliderDef[];
}

export function getDebugColliderSnapshot(): DebugColliderSnapshot {
  const dynamicCircles: CircleColliderDef[] = [];
  for (const entry of dynamicById.values()) {
    dynamicCircles.push(entry.c);
  }
  return {
    staticCircles,
    staticBoxes,
    scatterCircles,
    dynamicCircles,
  };
}
