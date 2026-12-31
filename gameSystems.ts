// components/gameSystems.ts — strictly typed factory bundle for Briarhearth Vale / Help! My Village!
// All systems are factory-created so multiple runs / restarts stay completely isolated.

export interface SpatialPoint {
  x: number;
  y: number;
  z?: number;
}

export interface SpatialEntity {
  position: SpatialPoint;
}

export interface SpawnPoint extends SpatialEntity {
  id?: string;
}

export interface WaystonePoint extends SpatialEntity {
  id: string;
  name?: string;
}

// --- shared -----------------------------------------------------------------

export function distance3D(a: SpatialPoint, b: SpatialPoint): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.hypot(dx, dy, dz);
}

// --- 1. PickupGuard ---------------------------------------------------------
// Prevents a destroyed pickup or opened chest from being collected twice.

export interface PickupGuard {
  tryCollect: (id: string | number) => boolean;
  has: (id: string | number) => boolean;
  reset: () => void;
}

export function createPickupGuard(): PickupGuard {
  const collected = new Set<string | number>();
  return {
    tryCollect(id: string | number) {
      if (collected.has(id)) return false;
      collected.add(id);
      return true;
    },
    has(id: string | number) {
      return collected.has(id);
    },
    reset() {
      collected.clear();
    },
  };
}

// --- 2. RelicRoller ---------------------------------------------------------
// Weighted relic drop with a bad-luck pity counter.

export interface RelicRollEntry {
  readonly id: string;
  readonly weight: number;
  readonly minLevel: number;
}

export const DEFAULT_RELIC_POOL: readonly RelicRollEntry[] = [
  {id: 'ashen_phoenix_ember', weight: 6, minLevel: 1},
  {id: 'tidecallers_shell', weight: 10, minLevel: 1},
  {id: 'wardens_oath', weight: 14, minLevel: 2},
  {id: 'chronal_gear', weight: 8, minLevel: 3},
  {id: 'emberweave_charm', weight: 4, minLevel: 4},
];

export const DEFAULT_PITY_THRESHOLD = 12;

export interface RelicRollerOptions {
  relics?: readonly RelicRollEntry[];
  pityThreshold?: number;
}

export interface RelicRoller {
  roll: (heroLevel: number, forcedRoll?: number) => string | null;
  getPity: () => number;
  resetPity: () => void;
}

export function createRelicRoller({
  relics = DEFAULT_RELIC_POOL,
  pityThreshold = DEFAULT_PITY_THRESHOLD,
}: RelicRollerOptions = {}): RelicRoller {
  let pity = 0;

  function eligibleWeight(heroLevel: number, rareOnly: boolean): number {
    let total = 0;
    for (const r of relics) {
      if (heroLevel < r.minLevel) continue;
      if (rareOnly && r.weight > 10) continue;
      total += r.weight;
    }
    return total;
  }

  return {
    roll(heroLevel: number, forcedRoll = Math.random()): string | null {
      const rareOnly = pity + 1 >= pityThreshold;
      const total = eligibleWeight(heroLevel, rareOnly) || eligibleWeight(heroLevel, false);
      if (total <= 0) return null;

      pity += 1;
      const effectiveRareOnly = rareOnly && eligibleWeight(heroLevel, true) > 0;
      const target = Math.max(0, Math.min(0.999999, forcedRoll)) * total;
      let cursor = 0;

      for (const r of relics) {
        if (heroLevel < r.minLevel) continue;
        if (effectiveRareOnly && r.weight > 10) continue;
        cursor += r.weight;
        if (target <= cursor) {
          pity = 0;
          return r.id;
        }
      }
      return null;
    },
    getPity() {
      return pity;
    },
    resetPity() {
      pity = 0;
    },
  };
}

// --- 3. Tween ---------------------------------------------------------------
// Smooth easing for HP / focus bars instead of abrupt width snaps.

export const easeOutQuad = (t: number): number => 1 - (1 - t) * (1 - t);
export const easeInOutQuad = (t: number): number =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export interface TweenInstance {
  readonly value: number;
  readonly done: boolean;
  tick: (dt: number) => number;
  cancel: () => void;
}

export function createTween(
  from: number,
  to: number,
  duration: number,
  ease: (t: number) => number = easeOutQuad,
): TweenInstance {
  const safeDur = Math.max(0.0001, duration);
  let elapsed = 0;
  let value = from;
  return {
    get value() {
      return value;
    },
    get done() {
      return elapsed >= safeDur;
    },
    tick(dt: number) {
      elapsed = Math.min(safeDur, elapsed + Math.max(0, dt));
      const t = elapsed / safeDur;
      value = from + (to - from) * ease(t);
      return value;
    },
    cancel() {
      elapsed = safeDur;
      value = to;
    },
  };
}

// --- 4. EncounterDirector ---------------------------------------------------
// Keeps a capped population alive around the player; despawns past the edge.

export type WeatherKind = 'clear' | 'cold_snap' | 'ashfall';

export interface EncounterDirectorOptions {
  maxAlive?: number;
  spawnRadius?: number;
  despawnRadius?: number;
  spawnInterval?: number;
}

export interface EncounterUpdateContext<T extends SpatialEntity> {
  playerPos: SpatialPoint;
  spawnPoints: readonly SpawnPoint[];
  instantiate: (point: SpawnPoint) => T | null;
  destroy: (entity: T) => void;
}

export interface EncounterDirector<T extends SpatialEntity = SpatialEntity> {
  setWeather: (w: WeatherKind) => void;
  getAliveCount: () => number;
  getAlive: () => T[];
  update: (dt: number, ctx: EncounterUpdateContext<T>) => void;
  reset: () => void;
}

export function createEncounterDirector<T extends SpatialEntity = SpatialEntity>({
  maxAlive = 5,
  spawnRadius = 38,
  despawnRadius = 62,
  spawnInterval = 4.2,
}: EncounterDirectorOptions = {}): EncounterDirector<T> {
  const alive: T[] = [];
  let timer = 0;
  let weather: WeatherKind = 'clear';

  return {
    setWeather(w: WeatherKind) {
      weather = w;
    },
    getAliveCount() {
      return alive.length;
    },
    getAlive() {
      return alive.slice();
    },

    update(dt: number, {playerPos, spawnPoints, instantiate, destroy}) {
      for (let i = alive.length - 1; i >= 0; i--) {
        const e = alive[i];
        if (!e || !e.position) {
          alive.splice(i, 1);
          continue;
        }
        if (distance3D(playerPos, e.position) > despawnRadius) {
          destroy(e);
          alive.splice(i, 1);
        }
      }

      timer += dt;
      if (timer < spawnInterval) return;
      timer = 0;

      let cap = maxAlive;
      if (weather === 'cold_snap') cap = maxAlive + 2;
      else if (weather === 'ashfall') cap = Math.max(1, maxAlive - 1);
      if (alive.length >= cap) return;

      const candidates = spawnPoints.filter((pt) => {
        const d = distance3D(playerPos, pt.position);
        return d > 12 && d < spawnRadius;
      });
      if (candidates.length === 0) return;

      const chosen = candidates[Math.floor(Math.random() * candidates.length)];
      const spawned = instantiate(chosen);
      if (spawned) alive.push(spawned);
    },

    reset() {
      alive.length = 0;
      timer = 0;
    },
  };
}

// --- 5. DogCompanion --------------------------------------------------------
// Three-state follow / engage / return controller + tactical field commands.

export type DogAIState = 'follow' | 'engage' | 'return';
export type DogCommandKind = 'none' | 'sic' | 'howl' | 'heel';

export interface DogCompanionOptions {
  playerPos?: () => SpatialPoint;
  attackRange?: number;
  followDistance?: number;
  aggroRadius?: number;
  moveSpeed?: number;
  startPosition?: SpatialPoint;
  howlRadius?: number;
  howlStun?: number;
}

export interface DogCompanionController<T extends SpatialEntity = SpatialEntity> {
  readonly state: DogAIState;
  readonly position: {x: number; y: number; z: number};
  readonly target: T | null;
  commandSic: () => void;
  commandHowl: () => void;
  commandHeel: () => void;
  update: (
    dt: number,
    ctx: {
      enemies: readonly T[];
      onHit?: (enemy: T) => void;
      onHowl?: (enemy: T, stunSec: number) => void;
    },
  ) => void;
  reset: () => void;
}

export function createDogCompanion<T extends SpatialEntity = SpatialEntity>({
  playerPos = () => ({x: 0, y: 0, z: 0}),
  attackRange = 3.2,
  followDistance = 4.5,
  aggroRadius = 14,
  moveSpeed = 7.5,
  startPosition = {x: 0, y: 0, z: 0},
  howlRadius = 6,
  howlStun = 1.5,
}: DogCompanionOptions = {}): DogCompanionController<T> {
  let state: DogAIState = 'follow';
  let target: T | null = null;
  let command: DogCommandKind = 'none';
  let commandTimer = 0;
  const pos = {
    x: startPosition.x,
    y: startPosition.y,
    z: startPosition.z ?? 0,
  };

  function moveToward(goal: SpatialPoint, dt: number) {
    const dx = goal.x - pos.x;
    const dy = goal.y - pos.y;
    const dz = (goal.z ?? 0) - pos.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.15) return;
    const step = Math.min(dist, moveSpeed * dt);
    pos.x += (dx / dist) * step;
    pos.y += (dy / dist) * step;
    pos.z += (dz / dist) * step;
  }

  return {
    get state() {
      return state;
    },
    get position() {
      return pos;
    },
    get target() {
      return target;
    },

    commandSic() {
      command = 'sic';
      commandTimer = 1.2;
    },
    commandHowl() {
      command = 'howl';
      commandTimer = 0.6;
    },
    commandHeel() {
      command = 'heel';
      commandTimer = 0.4;
    },

    update(dt, {enemies, onHit, onHowl}) {
      const p = playerPos();

      if (commandTimer > 0) commandTimer -= dt;
      if (command === 'howl' && commandTimer <= 0) {
        for (const e of enemies) {
          if (distance3D(pos, e.position) <= howlRadius) onHowl?.(e, howlStun);
        }
        command = 'none';
      } else if (command === 'sic' && commandTimer <= 0) {
        const enemy = enemies.find((e) => distance3D(p, e.position) < aggroRadius * 1.5);
        if (enemy) {
          target = enemy;
          state = 'engage';
        }
        command = 'none';
      } else if (command === 'heel' && commandTimer <= 0) {
        state = 'return';
        target = null;
        command = 'none';
      }

      if (state === 'follow') {
        const enemy = enemies.find((e) => distance3D(p, e.position) < aggroRadius);
        if (enemy) {
          target = enemy;
          state = 'engage';
        } else {
          moveToward(p, dt);
        }
      } else if (state === 'engage') {
        if (!target || !target.position) {
          state = 'return';
          target = null;
          return;
        }
        const d = distance3D(pos, target.position);
        if (d > aggroRadius * 1.4) {
          state = 'return';
          target = null;
          return;
        }
        if (d > attackRange) moveToward(target.position, dt);
        else onHit?.(target);
      } else {
        moveToward(p, dt);
        if (distance3D(pos, p) <= followDistance) state = 'follow';
      }
    },

    reset() {
      state = 'follow';
      target = null;
      command = 'none';
      commandTimer = 0;
      pos.x = startPosition.x;
      pos.y = startPosition.y;
      pos.z = startPosition.z ?? 0;
    },
  };
}

// --- 6. ComboTracker --------------------------------------------------------
// Three-hit chain with a timing window that resets if the player pauses.

export interface ComboTracker {
  registerAttack: () => number;
  update: (dt: number) => void;
  readonly chain: number;
  reset: () => void;
}

export function createComboTracker({
  window = 0.55,
  maxChain = 3,
}: {window?: number; maxChain?: number} = {}): ComboTracker {
  let chain = 0;
  let sinceLast = 999;
  return {
    registerAttack() {
      chain = sinceLast <= window && chain < maxChain ? chain + 1 : 1;
      sinceLast = 0;
      return chain;
    },
    update(dt: number) {
      sinceLast += dt;
      if (sinceLast > window && chain > 0) chain = 0;
    },
    get chain() {
      return chain;
    },
    reset() {
      chain = 0;
      sinceLast = 999;
    },
  };
}

// --- 7. WaystoneNetwork -----------------------------------------------------
// Discovery by proximity; initial waystones start attuned.

export interface WaystoneNetwork {
  isDiscovered: (id: string) => boolean;
  listDiscovered: () => string[];
  discover: (id: string) => boolean;
  update: (
    playerPos: SpatialPoint,
    waystones: readonly WaystonePoint[],
    onDiscover?: (stone: WaystonePoint) => void,
  ) => void;
  reset: () => void;
}

export function createWaystoneNetwork({
  discoveryRadius = 4.5,
  initial = {'ws-square': true},
}: {
  discoveryRadius?: number;
  initial?: Record<string, boolean>;
} = {}): WaystoneNetwork {
  const discovered: Record<string, boolean> = {...initial};
  return {
    isDiscovered(id: string) {
      return Boolean(discovered[id]);
    },
    listDiscovered() {
      return Object.keys(discovered).filter((k) => discovered[k]);
    },
    discover(id: string) {
      if (discovered[id]) return false;
      discovered[id] = true;
      return true;
    },
    update(playerPos, waystones, onDiscover) {
      for (const stone of waystones) {
        if (discovered[stone.id]) continue;
        if (distance3D(playerPos, stone.position) <= discoveryRadius) {
          discovered[stone.id] = true;
          onDiscover?.(stone);
        }
      }
    },
    reset() {
      for (const k of Object.keys(discovered)) delete discovered[k];
      Object.assign(discovered, initial);
    },
  };
}

// --- 8. DayNightCycle -------------------------------------------------------
// Returns sun intensity / color / ambient each frame from a 0..1 hour.

export interface DayNightOutput {
  timeOfDay: number;
  sunIntensity: number;
  sunColor: {r: number; g: number; b: number};
  ambient: number;
}

export interface DayNightCycle {
  readonly timeOfDay: number;
  setTimeOfDay: (t: number) => void;
  update: (dt: number) => DayNightOutput;
  reset: () => void;
}

function skyColor(hour: number): {r: number; g: number; b: number} {
  if (hour < 0.25) return {r: 0.1, g: 0.14, b: 0.28}; // pre-dawn
  if (hour < 0.5) return {r: 1.0, g: 0.72, b: 0.45}; // dawn gold
  if (hour < 0.75) return {r: 0.55, g: 0.72, b: 1.0}; // daylight
  return {r: 0.85, g: 0.38, b: 0.22}; // dusk ember
}

export function createDayNightCycle({
  dayLengthSeconds = 240,
  startTime = 0.42,
}: {
  dayLengthSeconds?: number;
  startTime?: number;
} = {}): DayNightCycle {
  let timeOfDay = startTime;
  return {
    get timeOfDay() {
      return timeOfDay;
    },
    setTimeOfDay(t: number) {
      timeOfDay = ((t % 1) + 1) % 1;
    },
    update(dt: number) {
      timeOfDay = (timeOfDay + dt / Math.max(1, dayLengthSeconds)) % 1;
      const angle = (timeOfDay - 0.25) * Math.PI * 2;
      const height = Math.sin(angle);
      return {
        timeOfDay,
        sunIntensity: Math.max(0.08, height * 1.1),
        sunColor: skyColor(timeOfDay),
        ambient: 0.15 + (0.55 - 0.15) * Math.max(0, height),
      };
    },
    reset() {
      timeOfDay = startTime;
    },
  };
}

// --- 9. ActiveReload --------------------------------------------------------
// Timed sweet-spot "temper" window after finishers & Dawnbreaker bursts.

export type ActiveReloadResult = 'perfect' | 'good' | 'jam' | 'miss' | null;

export interface ActiveReloadOptions {
  duration?: number;
  sweetStart?: number;
  sweetEnd?: number;
}

export interface ActiveReload {
  start: () => void;
  tick: (dt: number) => void;
  press: () => ActiveReloadResult;
  reset: () => void;
  readonly active: boolean;
  readonly progress: number;
  readonly result: ActiveReloadResult;
  readonly sweetStart: number;
  readonly sweetEnd: number;
}

export function createActiveReload({
  duration = 0.9,
  sweetStart = 0.55,
  sweetEnd = 0.75,
}: ActiveReloadOptions = {}): ActiveReload {
  const safeDuration = Math.max(0.05, duration);
  let active = false;
  let elapsed = 0;
  let result: ActiveReloadResult = null;

  return {
    start() {
      active = true;
      elapsed = 0;
      result = null;
    },
    tick(dt: number) {
      if (!active) return;
      elapsed += Math.max(0, dt);
      if (elapsed >= safeDuration) {
        active = false;
        result = 'miss';
      }
    },
    press() {
      if (!active) return null;
      active = false;
      const t = elapsed / safeDuration;
      if (t >= sweetStart && t <= sweetEnd) {
        result = 'perfect';
        return 'perfect';
      }
      if (t > 0.2) {
        result = 'good';
        return 'good';
      }
      result = 'jam';
      return 'jam';
    },
    reset() {
      active = false;
      elapsed = 0;
      result = null;
    },
    get active() {
      return active;
    },
    get progress() {
      return active ? Math.min(1, elapsed / safeDuration) : 1;
    },
    get result() {
      return result;
    },
    get sweetStart() {
      return sweetStart;
    },
    get sweetEnd() {
      return sweetEnd;
    },
  };
}

// --- 10. DBNO (Down But Not Out) --------------------------------------------
// Tracks staggered/downed units with a recovery timer, finisher, and revive.

export interface DBNOState {
  timer: number;
  hp: number;
}

export interface DBNOOptions {
  bleedOut?: number;
}

export interface DBNOSystem {
  knockDown: (id: string | number, hp?: number) => void;
  isDown: (id: string | number) => boolean;
  tick: (dt: number, onExpire?: (id: string | number) => void) => void;
  execute: (id: string | number) => boolean;
  revive: (id: string | number) => boolean;
  getRemaining: (id: string | number) => number;
  getDowned: () => (string | number)[];
  reset: () => void;
  readonly bleedOut: number;
}

export function createDBNO({bleedOut = 8}: DBNOOptions = {}): DBNOSystem {
  const safeBleedOut = Math.max(0.5, bleedOut);
  const downed = new Map<string | number, DBNOState>();

  return {
    knockDown(id: string | number, hp = 1) {
      downed.set(id, {timer: safeBleedOut, hp});
    },
    isDown(id: string | number) {
      return downed.has(id);
    },
    tick(dt: number, onExpire?: (id: string | number) => void) {
      const expired: (string | number)[] = [];
      for (const [id, state] of downed) {
        state.timer -= Math.max(0, dt);
        if (state.timer <= 0) {
          expired.push(id);
        }
      }
      for (const id of expired) {
        downed.delete(id);
        onExpire?.(id);
      }
    },
    execute(id: string | number) {
      if (!downed.has(id)) return false;
      downed.delete(id);
      return true;
    },
    revive(id: string | number) {
      if (!downed.has(id)) return false;
      downed.delete(id);
      return true;
    },
    getRemaining(id: string | number) {
      return Math.max(0, downed.get(id)?.timer ?? 0);
    },
    getDowned() {
      return Array.from(downed.keys());
    },
    reset() {
      downed.clear();
    },
    get bleedOut() {
      return safeBleedOut;
    },
  };
}

// --- 11. StunSystem ---------------------------------------------------------
// Heavy swings & Dawnbreaker fill an enemy's stun gauge; full -> stagger execute.

export interface StunSystemOptions {
  max?: number;
  cleaveStun?: number;
  strikeStun?: number;
}

export interface StunSystem {
  add: (enemyId: string, amount: number) => boolean;
  addCleave: (enemyId: string) => boolean;
  addStrike: (enemyId: string) => boolean;
  isStunned: (enemyId: string) => boolean;
  consume: (enemyId: string) => void;
  get: (enemyId: string) => number;
  reset: () => void;
  readonly max: number;
}

export function createStunSystem({
  max = 100,
  cleaveStun = 35,
  strikeStun = 22,
}: StunSystemOptions = {}): StunSystem {
  const meters = new Map<string, number>();

  return {
    add(enemyId: string, amount: number) {
      const next = Math.min(max, (meters.get(enemyId) ?? 0) + amount);
      meters.set(enemyId, next);
      return next >= max;
    },
    addCleave(enemyId: string) {
      return this.add(enemyId, cleaveStun);
    },
    addStrike(enemyId: string) {
      return this.add(enemyId, strikeStun);
    },
    isStunned(enemyId: string) {
      return (meters.get(enemyId) ?? 0) >= max;
    },
    consume(enemyId: string) {
      meters.delete(enemyId);
    },
    get(enemyId: string) {
      return meters.get(enemyId) ?? 0;
    },
    reset() {
      meters.clear();
    },
    get max() {
      return max;
    },
  };
}

// --- 12. ParryState ---------------------------------------------------------
// Amber telegraph = parryable (deflect at flash -> stagger window).
// Red telegraph = unblockable (dodge cleanly; guarding deals chip damage).

export type ParryKind = 'none' | 'parry' | 'unblockable';
export type ParryResult = 'none' | 'parry' | 'chip';

export interface ParryState {
  arm: (kind: Exclude<ParryKind, 'none'>) => void;
  tick: (dt: number) => void;
  tryGuard: () => ParryResult;
  readonly active: boolean;
  readonly kind: ParryKind;
  reset: () => void;
}

export function createParryState({window = 0.25}: {window?: number} = {}): ParryState {
  let armed = false;
  let timer = 0;
  let kind: ParryKind = 'none';

  return {
    arm(k) {
      armed = true;
      kind = k;
      timer = window;
    },
    tick(dt: number) {
      if (!armed) return;
      timer -= Math.max(0, dt);
      if (timer <= 0) {
        armed = false;
        kind = 'none';
      }
    },
    tryGuard() {
      if (!armed) return 'none';
      const result: ParryResult = kind === 'unblockable' ? 'chip' : 'parry';
      armed = false;
      kind = 'none';
      timer = 0;
      return result;
    },
    get active() {
      return armed;
    },
    get kind() {
      return kind;
    },
    reset() {
      armed = false;
      kind = 'none';
      timer = 0;
    },
  };
}

// --- 13. EmberFury ----------------------------------------------------------
// Fills on hits dealt & damage taken. Activate when full for +40% damage,
// +20% attack speed, 15% lifesteal, and a radial stagger pulse.

export interface EmberFuryOptions {
  max?: number;
  fillPerHit?: number;
  fillPerDamageTaken?: number;
  drainPerSecond?: number;
  damageBoost?: number;
  speedBoost?: number;
  lifesteal?: number;
  pulseRadius?: number;
  pulseStun?: number;
}

export interface EmberFury {
  addHit: (damage: number) => void;
  addDamageTaken: (damage: number) => void;
  activate: () => boolean;
  tick: (dt: number, damageTakenThisFrame?: number) => number;
  pulse: <T extends SpatialEntity>(
    playerPos: SpatialPoint,
    enemies: readonly T[],
    onPulse?: (enemy: T, stunSec: number) => void,
  ) => void;
  readonly active: boolean;
  readonly meter: number;
  readonly max: number;
  readonly ready: boolean;
  readonly damageMult: number;
  readonly speedMult: number;
  readonly lifestealPct: number;
  reset: () => void;
}

export function createEmberFury({
  max = 100,
  fillPerHit = 5,
  fillPerDamageTaken = 0.45,
  drainPerSecond = 10,
  damageBoost = 1.4,
  speedBoost = 1.2,
  lifesteal = 0.15,
  pulseRadius = 6,
  pulseStun = 1.15,
}: EmberFuryOptions = {}): EmberFury {
  let meter = 0;
  let active = false;

  return {
    addHit(damage: number) {
      if (!active) meter = Math.min(max, meter + fillPerHit + Math.max(0, damage) * 0.08);
    },
    addDamageTaken(damage: number) {
      if (!active) meter = Math.min(max, meter + Math.max(0, damage) * fillPerDamageTaken);
    },
    activate() {
      if (active || meter < max) return false;
      active = true;
      return true;
    },
    tick(dt: number, damageTakenThisFrame = 0) {
      if (!active) return meter;
      meter -= drainPerSecond * Math.max(0, dt) + Math.max(0, damageTakenThisFrame) * 0.3;
      if (meter <= 0) {
        meter = 0;
        active = false;
      }
      return meter;
    },
    pulse(playerPos, enemies, onPulse) {
      for (const e of enemies) {
        if (distance3D(playerPos, e.position) <= pulseRadius) {
          onPulse?.(e, pulseStun);
        }
      }
    },
    get active() {
      return active;
    },
    get meter() {
      return meter;
    },
    get max() {
      return max;
    },
    get ready() {
      return meter >= max;
    },
    get damageMult() {
      return active ? damageBoost : 1;
    },
    get speedMult() {
      return active ? speedBoost : 1;
    },
    get lifestealPct() {
      return active ? lifesteal : 0;
    },
    reset() {
      meter = 0;
      active = false;
    },
  };
}

// --- 14. BladeRecall (Curved Auto-Returning Boomerang) ----------------------
// Sweeps outward in a curved arc, slices foes, and automatically returns to
// the hero (or recalls early on re-press) while curving magnetically through enemies.

export type BladeRecallState = 'held' | 'flying' | 'embedded' | 'returning';

export interface BladeRecallTarget extends SpatialEntity {
  id: string;
}

export interface BladeRecallOptions {
  speed?: number;
  hitRadius?: number;
  magnetRadius?: number;
  autoReturn?: boolean;
  curveAmplitude?: number;
}

export interface BladeRecall {
  readonly state: BladeRecallState;
  readonly position: {x: number; y: number; z: number};
  throwTo: (target: SpatialPoint, from: SpatialPoint) => void;
  recall: () => void;
  update: (
    dt: number,
    ctx: {
      ownerPos: SpatialPoint;
      enemies?: readonly BladeRecallTarget[];
      onHit?: (enemy: BladeRecallTarget, returning: boolean) => void;
    },
  ) => void;
  reset: () => void;
}

export function createBladeRecall({
  speed = 22,
  hitRadius = 1.65,
  magnetRadius = 5.4,
  autoReturn = true,
  curveAmplitude = 2.6,
}: BladeRecallOptions = {}): BladeRecall {
  let state: BladeRecallState = 'held';
  const pos = {x: 0, y: 0, z: 0};
  const start = {x: 0, y: 0, z: 0};
  const target = {x: 0, y: 0, z: 0};
  let flightProgress = 0;
  let flightDuration = 0.55;
  let curveDir = 1;
  const hitOnPass = new Set<string>();

  function moveToward(dest: SpatialPoint, dt: number, spdMult = 1): boolean {
    const dx = dest.x - pos.x;
    const dy = dest.y - pos.y;
    const dz = (dest.z ?? 0) - pos.z;
    const d = Math.hypot(dx, dy, dz);
    if (d < 0.45) return true;
    const step = Math.min(d, speed * spdMult * Math.max(0, dt));
    pos.x += (dx / d) * step;
    pos.y += (dy / d) * step;
    pos.z += (dz / d) * step;
    return false;
  }

  return {
    get state() {
      return state;
    },
    get position() {
      return pos;
    },

    throwTo(t, from) {
      state = 'flying';
      hitOnPass.clear();
      start.x = from.x;
      start.y = from.y;
      start.z = from.z ?? 0;
      target.x = t.x;
      target.y = t.y;
      target.z = t.z ?? 0;
      pos.x = start.x;
      pos.y = start.y;
      pos.z = start.z;
      const dist = Math.hypot(target.x - start.x, target.z - start.z);
      flightProgress = 0;
      flightDuration = Math.max(0.28, Math.min(0.75, dist / Math.max(10, speed)));
      curveDir = curveDir > 0 ? -1 : 1; // Alternate left/right curved boomerang throws
    },

    recall() {
      if (state === 'embedded' || state === 'flying') {
        state = 'returning';
        hitOnPass.clear();
      }
    },

    update(dt, {ownerPos, enemies = [], onHit}) {
      if (state === 'held' || state === 'embedded') return;

      if (state === 'flying') {
        flightProgress += Math.max(0, dt) / flightDuration;
        const u = Math.min(1, flightProgress);
        const eased = 1 - (1 - u) * (1 - u); // Quick burst out, smooth hang at apex
        const dx = target.x - start.x;
        const dz = target.z - start.z;
        const len = Math.hypot(dx, dz) || 1;
        const perpX = (-dz / len) * curveDir;
        const perpZ = (dx / len) * curveDir;
        const arcOffset = Math.sin(u * Math.PI) * Math.min(curveAmplitude, len * 0.28);

        pos.x = start.x + dx * eased + perpX * arcOffset;
        pos.z = start.z + dz * eased + perpZ * arcOffset;
        pos.y = start.y + (target.y - start.y) * eased + Math.sin(u * Math.PI) * 0.55;

        for (const e of enemies) {
          if (hitOnPass.has(e.id)) continue;
          if (distance3D(pos, e.position) <= hitRadius) {
            hitOnPass.add(e.id);
            onHit?.(e, false);
          }
        }

        if (u >= 1) {
          if (autoReturn) {
            // Classic boomerang: seamlessly curve straight back to hero!
            state = 'returning';
            hitOnPass.clear();
          } else {
            state = 'embedded';
          }
        }
        return;
      }

      // Returning: bias path magnetically through nearby un-hit enemies on the way home.
      let goal: SpatialPoint = ownerPos;
      let homingEnemy = false;
      for (const e of enemies) {
        if (hitOnPass.has(e.id)) continue;
        if (
          distance3D(pos, e.position) < magnetRadius &&
          distance3D(e.position, ownerPos) < 16
        ) {
          goal = e.position;
          homingEnemy = true;
          break;
        }
      }

      const arrived = moveToward(goal, dt, 1.15);
      if (arrived && !homingEnemy) {
        state = 'held';
        return;
      }

      for (const e of enemies) {
        if (hitOnPass.has(e.id)) continue;
        if (distance3D(pos, e.position) <= hitRadius) {
          hitOnPass.add(e.id);
          onHit?.(e, true);
        }
      }

      // Catch boomerang cleanly whenever it sweeps back past the hero
      if (distance3D(pos, ownerPos) < 0.95) {
        state = 'held';
      }
    },

    reset() {
      state = 'held';
      flightProgress = 0;
      hitOnPass.clear();
    },
  };
}

// --- 15. HordeDirector ------------------------------------------------------
// Wave-based Beacon defense: fight -> intermission -> next wave -> boss wave every 5th.

export type HordePhase = 'idle' | 'fighting' | 'intermission' | 'victory';

export interface HordeDirectorOptions {
  waves?: number;
  intermission?: number;
  bossEvery?: number;
}

export interface HordeDirector {
  readonly wave: number;
  readonly phase: HordePhase;
  readonly isBossWave: boolean;
  start: () => void;
  update: (
    dt: number,
    ctx: {
      enemiesAlive: number;
      onWaveStart?: (wave: number, isBoss: boolean) => void;
      onVictory?: () => void;
    },
  ) => void;
  reset: () => void;
}

export function createHordeDirector({
  waves = 15,
  intermission = 6,
  bossEvery = 5,
}: HordeDirectorOptions = {}): HordeDirector {
  let wave = 0;
  let phase: HordePhase = 'idle';
  let timer = 0;

  return {
    get wave() {
      return wave;
    },
    get phase() {
      return phase;
    },
    get isBossWave() {
      return wave > 0 && wave % bossEvery === 0;
    },

    start() {
      wave = 1;
      phase = 'fighting';
      timer = 0;
    },

    update(dt, {enemiesAlive, onWaveStart, onVictory}) {
      if (phase === 'fighting' && enemiesAlive === 0) {
        if (wave >= waves) {
          phase = 'victory';
          onVictory?.();
          return;
        }
        phase = 'intermission';
        timer = intermission;
      } else if (phase === 'intermission') {
        timer -= Math.max(0, dt);
        if (timer <= 0) {
          wave += 1;
          phase = 'fighting';
          onWaveStart?.(wave, wave % bossEvery === 0);
        }
      }
    },

    reset() {
      wave = 0;
      phase = 'idle';
      timer = 0;
    },
  };
}

// --- 15b. RallySystem (Recoverable HP Counter-Attack Window) ----------------
// 60% of incoming HP damage (scaled by specialization & boss hits) enters a
// decaying recoverable pool. Landing slashes, cleaves, hatchet throws, burn
// ticks, chain sparks, dash strikes, or finishers claws HP back.

export type RallyHitKind =
  | 'melee_slash'
  | 'cleave'
  | 'hatchet'
  | 'burn_tick'
  | 'chain_lightning'
  | 'dash_strike'
  | 'finisher';

export interface RallyOptions {
  maxWindow?: number;
  recoverPct?: number;
  hitHealRatio?: number;
  chronalBonusSec?: number;
  phoenixCritHeal?: number;
  hearthguardBarrierBonus?: number;
}

export interface RallyDamageCtx {
  frame: number;
  maxHp: number;
  specialization?: string;
  equippedRelics?: readonly string[];
  isBossHit?: boolean;
}

export interface RallyHitCtx {
  kind: RallyHitKind;
  maxHp: number;
  currentHp: number;
  specialization?: string;
  equippedRelics?: readonly string[];
  furyActive?: boolean;
  isCrit?: boolean;
}

export interface RallyHitOutcome {
  healed: number;
  barrierGained: number;
  depleted: boolean;
}

export interface RallySystem {
  onDamageTaken: (dmg: number, ctx?: RallyDamageCtx) => number;
  onHitDealt: (dmgDealt: number, ctx?: RallyHitCtx) => RallyHitOutcome;
  onPerfectDodge: (dmgAvoided: number, currentHp: number, maxHp: number) => number;
  tick: (dt: number) => number;
  readonly recoverableHp: number;
  readonly timer: number;
  readonly maxWindow: number;
  readonly windowActive: boolean;
  readonly barColor: string;
  readonly totalRecovered: number;
  readonly totalDecayed: number;
  reset: () => void;
}

const RALLY_CONVERT_BY_KIND: Record<RallyHitKind, number> = {
  melee_slash: 0.5,
  cleave: 0.75,
  hatchet: 0.4,
  burn_tick: 0.35,
  chain_lightning: 0.25,
  dash_strike: 0.65,
  finisher: 1.0,
};

export function createRallySystem({
  maxWindow = 3.0,
  recoverPct = 0.6,
  hitHealRatio = 0.5,
  chronalBonusSec = 1.25,
  phoenixCritHeal = 15,
  hearthguardBarrierBonus = 10,
}: RallyOptions = {}): RallySystem {
  const baseWindow = Math.max(0.5, maxWindow);
  let activeWindow = baseWindow;
  let recoverableHp = 0;
  let timer = 0;
  let lastDamageFrame = -1;
  let totalRecovered = 0;
  let totalDecayed = 0;

  return {
    onDamageTaken(dmg: number, ctx?: RallyDamageCtx) {
      const safeDmg = Math.max(0, Math.round(dmg));
      if (safeDmg <= 0) return 0;
      if (ctx && ctx.frame === lastDamageFrame) return 0;

      const hasChronal = ctx?.equippedRelics?.includes('chronal_gear') ?? false;
      activeWindow = hasChronal ? baseWindow + chronalBonusSec : baseWindow;

      let ratio = recoverPct;
      if (ctx?.specialization === 'galewalker') ratio = 0.72;
      else if (ctx?.specialization === 'hearthguard') ratio = 0.65;
      else if (ctx?.specialization === 'sunblade') ratio = 0.6;
      if (ctx?.isBossHit) ratio = Math.min(0.75, ratio + 0.1);

      const added = Math.round(safeDmg * ratio);
      const maxHp = ctx?.maxHp ?? 0;
      const cap = maxHp > 0 ? Math.round(maxHp * 0.85) : Number.MAX_SAFE_INTEGER;
      const nextPool = Math.min(cap, recoverableHp + added);
      const actualAdded = Math.max(0, nextPool - recoverableHp);

      recoverableHp = nextPool;
      timer = activeWindow;
      if (ctx) lastDamageFrame = ctx.frame;
      return actualAdded;
    },

    onHitDealt(dmgDealt: number, ctx?: RallyHitCtx): RallyHitOutcome {
      if (recoverableHp <= 0 || timer <= 0 || dmgDealt <= 0) {
        return {healed: 0, barrierGained: 0, depleted: recoverableHp <= 0};
      }
      const kind = ctx?.kind ?? 'melee_slash';
      let convert = ctx ? RALLY_CONVERT_BY_KIND[kind] : hitHealRatio;

      if (ctx?.specialization === 'galewalker') {
        if (kind === 'melee_slash' || kind === 'cleave' || kind === 'dash_strike') {
          convert *= 1.15;
        }
      } else if (ctx?.specialization === 'sunblade') {
        if (kind === 'burn_tick') convert = 0.6;
        else if (kind === 'chain_lightning') convert = 0.45;
      }

      if (ctx?.furyActive) {
        convert = Math.max(convert, 1.0);
      }

      let rawHeal = Math.round(dmgDealt * convert);
      if (ctx?.isCrit && ctx.equippedRelics?.includes('ashen_phoenix_ember')) {
        rawHeal += phoenixCritHeal;
      }

      const missingHp = ctx ? Math.max(0, ctx.maxHp - ctx.currentHp) : rawHeal;
      const healed = Math.min(recoverableHp, rawHeal, missingHp);
      recoverableHp = Math.max(0, recoverableHp - healed);
      totalRecovered += healed;

      let barrierGained = 0;
      if (
        ctx?.specialization === 'hearthguard' &&
        (kind === 'finisher' || kind === 'cleave') &&
        healed > 0
      ) {
        barrierGained = hearthguardBarrierBonus;
      }

      const depleted = recoverableHp <= 0;
      if (depleted) timer = 0;
      return {healed, barrierGained, depleted};
    },

    onPerfectDodge(dmgAvoided: number, currentHp: number, maxHp: number) {
      if (dmgAvoided <= 0 || currentHp >= maxHp) return 0;
      const heal = Math.min(maxHp - currentHp, Math.max(1, Math.round(dmgAvoided * 0.25)));
      totalRecovered += heal;
      return heal;
    },

    tick(dt: number) {
      if (recoverableHp <= 0 || timer <= 0) return 0;
      const step = Math.min(Math.max(0, dt), timer);
      // Proportional smooth linear drain over the remaining window
      const prevTimer = timer;
      timer = Math.max(0, timer - step);
      const fraction = prevTimer > 0 ? step / prevTimer : 1;
      const drain = Math.min(
        recoverableHp,
        Math.max(step > 0 && timer <= 0 ? recoverableHp : 0, Math.round(recoverableHp * fraction)),
      );
      recoverableHp = Math.max(0, recoverableHp - drain);
      totalDecayed += drain;
      if (timer <= 0 || recoverableHp <= 0) {
        recoverableHp = 0;
        timer = 0;
      }
      return drain;
    },

    get recoverableHp() {
      return recoverableHp;
    },
    get timer() {
      return timer;
    },
    get maxWindow() {
      return activeWindow;
    },
    get windowActive() {
      return recoverableHp > 0 && timer > 0;
    },
    get barColor() {
      if (recoverableHp <= 0) return '#57534e';
      const r = activeWindow > 0 ? timer / activeWindow : 0;
      if (r > 0.55) return '#fbbf24';
      if (r > 0.25) return '#f59e0b';
      return '#dc2626';
    },
    get totalRecovered() {
      return totalRecovered;
    },
    get totalDecayed() {
      return totalDecayed;
    },
    reset() {
      activeWindow = baseWindow;
      recoverableHp = 0;
      timer = 0;
      lastDamageFrame = -1;
      totalRecovered = 0;
      totalDecayed = 0;
    },
  };
}

// --- 15c. Timed Wave Escalation Beats ---------------------------------------
// Key milestone waves trigger elite surges, hidden vaults, Sun Orb surges,
// supply caches, weather shifts, boss encounters & Grand Gnome Colossus.

export type WaveBeatEvent =
  | {kind: 'spawn_elite'; modifier: 'frenzy' | 'shielded' | 'giant'; label: string}
  | {kind: 'open_vault'; x: number; z: number; label: string}
  | {kind: 'trigger_weather'; weather: WeatherKind; label: string}
  | {kind: 'spawn_monolith'; label: string}
  | {kind: 'gene_orb_surge'; count: number; label: string}
  | {kind: 'supply_cache'; tonics: number; gold: number; label: string};

export const TRIAL_WAVE_BEATS: Readonly<Record<number, WaveBeatEvent>> = {
  3: {kind: 'spawn_elite', modifier: 'frenzy', label: 'Frenzy Gnome Squad'},
  5: {kind: 'open_vault', x: -22.2, z: -7.2, label: 'Vault Unsealed'},
  6: {kind: 'gene_orb_surge', count: 4, label: 'Sun Orb Surge'},
  8: {kind: 'trigger_weather', weather: 'ashfall', label: 'Amber Leaf Breeze'},
  9: {kind: 'supply_cache', tonics: 2, gold: 55, label: 'Supply Cache'},
  12: {kind: 'spawn_monolith', label: 'Grand Gnome Colossus'},
};

/** Resolves scripted beats AND repeating endless-loop Trial beats past Wave 12. */
export function getWaveBeatForWave(wave: number): WaveBeatEvent | null {
  const fixed = TRIAL_WAVE_BEATS[wave];
  if (fixed) return fixed;
  if (wave > 12) {
    if (wave % 12 === 0) {
      return {kind: 'spawn_monolith', label: 'Grand Gnome Colossus'};
    }
    if (wave % 5 === 0) {
      return wave % 10 === 0
        ? {kind: 'supply_cache', tonics: 2, gold: 60 + wave * 3, label: 'Supply Cache'}
        : {kind: 'gene_orb_surge', count: 4, label: 'Sun Orb Surge'};
    }
    if (wave % 3 === 0) {
      const mods = ['frenzy', 'shielded', 'giant'] as const;
      const mod = mods[Math.floor(wave / 3) % mods.length];
      return {kind: 'spawn_elite', modifier: mod, label: `${mod.toUpperCase()} Gnome Surge`};
    }
  }
  return null;
}

/** Looks ahead to the next upcoming Trial wave beat for compact HUD preview. */
export function getNextTrialWaveBeat(afterWave: number): {wave: number; label: string} | null {
  for (let w = afterWave + 1; w <= afterWave + 12; w++) {
    const beat = getWaveBeatForWave(w);
    if (beat) return {wave: w, label: beat.label};
  }
  return null;
}

// --- 16. createGameSystems --------------------------------------------------
// One-call bundle + single update() wired straight into the R3F frame loop.

export interface GameSystemsConfig<T extends SpatialEntity = SpatialEntity> {
  relics?: RelicRollerOptions;
  encounter?: EncounterDirectorOptions;
  combo?: {window?: number; maxChain?: number};
  waystones?: {discoveryRadius?: number; initial?: Record<string, boolean>};
  dayNight?: {dayLengthSeconds?: number; startTime?: number};
  dog?: DogCompanionOptions;
  activeReload?: ActiveReloadOptions;
  dbno?: DBNOOptions;
  stun?: StunSystemOptions;
  parry?: {window?: number};
  fury?: EmberFuryOptions;
  blade?: BladeRecallOptions;
  horde?: HordeDirectorOptions;
  rally?: RallyOptions;
  _entityType?: T;
}

export interface GameSystemsUpdateContext<T extends SpatialEntity = SpatialEntity> {
  playerPos?: SpatialPoint;
  enemies?: readonly T[];
  bladeEnemies?: readonly BladeRecallTarget[];
  spawnPoints?: readonly SpawnPoint[];
  instantiate?: (point: SpawnPoint) => T | null;
  destroy?: (entity: T) => void;
  waystoneList?: readonly WaystonePoint[];
  onHit?: (enemy: T) => void;
  onHowl?: (enemy: T, stunSec: number) => void;
  onWaystoneDiscover?: (stone: WaystonePoint) => void;
  onAtmosphere?: (env: DayNightOutput) => void;
  onDbnoExpire?: (id: string | number) => void;
  onBladeHit?: (enemy: BladeRecallTarget, returning: boolean) => void;
  damageTakenThisFrame?: number;
  enemiesAlive?: number;
  onHordeWave?: (wave: number, isBoss: boolean) => void;
  onHordeVictory?: () => void;
}

export interface GameSystems<T extends SpatialEntity = SpatialEntity> {
  pickup: PickupGuard;
  relics: RelicRoller;
  encounter: EncounterDirector<T>;
  combo: ComboTracker;
  waystones: WaystoneNetwork;
  dayNight: DayNightCycle;
  dog: DogCompanionController<T>;
  activeReload: ActiveReload;
  dbno: DBNOSystem;
  stun: StunSystem;
  parry: ParryState;
  fury: EmberFury;
  blade: BladeRecall;
  horde: HordeDirector;
  rally: RallySystem;
  update: (dt: number, ctx?: GameSystemsUpdateContext<T>) => DayNightOutput;
  resetAll: () => void;
}

export function createGameSystems<T extends SpatialEntity = SpatialEntity>(
  config: GameSystemsConfig<T> = {},
): GameSystems<T> {
  const pickup = createPickupGuard();
  const relics = createRelicRoller(config.relics);
  const encounter = createEncounterDirector<T>(config.encounter);
  const combo = createComboTracker(config.combo);
  const waystones = createWaystoneNetwork(config.waystones);
  const dayNight = createDayNightCycle(config.dayNight);
  const dog = createDogCompanion<T>(config.dog);
  const activeReload = createActiveReload(config.activeReload);
  const dbno = createDBNO(config.dbno);
  const stun = createStunSystem(config.stun);
  const parry = createParryState(config.parry);
  const fury = createEmberFury(config.fury);
  const blade = createBladeRecall(config.blade);
  const horde = createHordeDirector(config.horde);
  const rally = createRallySystem(config.rally);

  return {
    pickup,
    relics,
    encounter,
    combo,
    waystones,
    dayNight,
    dog,
    activeReload,
    dbno,
    stun,
    parry,
    fury,
    blade,
    horde,
    rally,

    update(dt, ctx = {}) {
      combo.update(dt);
      activeReload.tick(dt);
      parry.tick(dt);
      dbno.tick(dt, ctx.onDbnoExpire);
      fury.tick(dt, ctx.damageTakenThisFrame ?? 0);
      rally.tick(dt);

      if (ctx.playerPos) {
        if (ctx.enemies) {
          dog.update(dt, {enemies: ctx.enemies, onHit: ctx.onHit, onHowl: ctx.onHowl});
        }
        if (ctx.spawnPoints?.length && ctx.instantiate && ctx.destroy) {
          encounter.update(dt, {
            playerPos: ctx.playerPos,
            spawnPoints: ctx.spawnPoints,
            instantiate: ctx.instantiate,
            destroy: ctx.destroy,
          });
        }
        if (ctx.waystoneList?.length) {
          waystones.update(ctx.playerPos, ctx.waystoneList, ctx.onWaystoneDiscover);
        }
        blade.update(dt, {
          ownerPos: ctx.playerPos,
          enemies: ctx.bladeEnemies,
          onHit: ctx.onBladeHit,
        });
      }

      if (
        typeof ctx.enemiesAlive === 'number' &&
        (horde.phase === 'fighting' || horde.phase === 'intermission')
      ) {
        horde.update(dt, {
          enemiesAlive: ctx.enemiesAlive,
          onWaveStart: ctx.onHordeWave,
          onVictory: ctx.onHordeVictory,
        });
      }

      const env = dayNight.update(dt);
      ctx.onAtmosphere?.(env);
      return env;
    },

    resetAll() {
      pickup.reset();
      relics.resetPity();
      encounter.reset();
      combo.reset();
      waystones.reset();
      dayNight.reset();
      dog.reset();
      activeReload.reset();
      dbno.reset();
      stun.reset();
      parry.reset();
      fury.reset();
      blade.reset();
      horde.reset();
      rally.reset();
    },
  };
}
