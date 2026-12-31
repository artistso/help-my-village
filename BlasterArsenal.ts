/**
 * Blaster Arsenal — Charge-and-Fire Weapon System for Help! My Village!
 *
 * Zero-allocation Struct-of-Arrays pool (`MAX_BUSTER_SHOTS = 48`) porting the
 * four elemental weapons:
 * - Dawn Buster (Plasma, always unlocked): 3-tier charge shot on AIM hold/release
 * - Monolith Saw (Timber, boss unlock): piercing returning saw blade
 * - Amber Shield (Amber, boss unlock): toggleable 4-petal orbiting shield
 * - Synapse Chain (Shadow, boss unlock): high-speed boss-weakness bolt that
 *   deals 2.5x damage and shatters boss telegraph wind-ups
 */

export const MAX_BUSTER_SHOTS = 48;
export const MAX_WPN_ENERGY = 28.0;

export const WPN_DAWN_BUSTER = 0;
export const WPN_MONOLITH_SAW = 1;
export const WPN_AMBER_SHIELD = 2;
export const WPN_SYNAPSE_CHAIN = 3;

export const ELEM_NEUTRAL = 0;
export const ELEM_SHADOW = 1;
export const ELEM_TIMBER = 2;
export const ELEM_PLASMA = 3;

export interface WeaponMeta {
  readonly id: number;
  readonly name: string;
  readonly shortName: string;
  readonly element: 'plasma' | 'timber' | 'amber' | 'shadow';
  readonly elemId: number;
  readonly energyCost: number;
  readonly color: string;
  readonly hotColor: string;
  readonly source: string;
}

export const ARSENAL_META: readonly WeaponMeta[] = [
  {
    id: WPN_DAWN_BUSTER,
    name: 'Dawn Buster',
    shortName: 'Buster',
    element: 'plasma',
    elemId: ELEM_PLASMA,
    energyCost: 0,
    color: '#38bdf8',
    hotColor: '#fde047',
    source: 'Starter',
  },
  {
    id: WPN_MONOLITH_SAW,
    name: 'Starfall Saw',
    shortName: 'Saw',
    element: 'timber',
    elemId: ELEM_TIMBER,
    energyCost: 2,
    color: '#4ade80',
    hotColor: '#bbf7d0',
    source: 'Gnome Arch-Gardener / Colossus',
  },
  {
    id: WPN_AMBER_SHIELD,
    name: 'Amber Shield',
    shortName: 'Shield',
    element: 'amber',
    elemId: ELEM_NEUTRAL,
    energyCost: 4,
    color: '#fbbf24',
    hotColor: '#fef08a',
    source: 'Gnome Admiral',
  },
  {
    id: WPN_SYNAPSE_CHAIN,
    name: 'Synapse Chain',
    shortName: 'Chain',
    element: 'shadow',
    elemId: ELEM_SHADOW,
    energyCost: 3,
    color: '#c084fc',
    hotColor: '#f5d0fe',
    source: 'Emperor Gnominous',
  },
];

export interface BlasterArsenalState {
  unlockedMask: number;
  equippedWpn: number;
  wpnEnergy: [number, number, number, number];
  busterChargeSec: number;
  shieldOrbitActive: boolean;
  shieldOrbitRad: number;
  shieldTickCd: number;
  fireCooldown: number;

  // SoA projectile pool (MAX_BUSTER_SHOTS = 48)
  shotActive: Uint8Array;
  shotX: Float32Array;
  shotY: Float32Array;
  shotZ: Float32Array;
  shotVx: Float32Array;
  shotVz: Float32Array;
  shotDmg: Float32Array;
  shotRadius: Float32Array;
  shotLife: Float32Array;
  shotPierce: Uint8Array;
  shotElem: Uint8Array;
  shotBoomerang: Uint8Array;
  shotChargeLv: Uint8Array;
  shotReturning: Uint8Array;
  /** Per-slot hit-tracking set so piercing shots hit each target cleanly once per pass. */
  shotHitIds: Set<string>[];
}

export function createBlasterArsenal(unlockedMask = 1 << WPN_DAWN_BUSTER): BlasterArsenalState {
  return {
    unlockedMask: (unlockedMask | (1 << WPN_DAWN_BUSTER)) & 0b1111,
    equippedWpn: WPN_DAWN_BUSTER,
    wpnEnergy: [MAX_WPN_ENERGY, MAX_WPN_ENERGY, MAX_WPN_ENERGY, MAX_WPN_ENERGY],
    busterChargeSec: 0,
    shieldOrbitActive: false,
    shieldOrbitRad: 0,
    shieldTickCd: 0,
    fireCooldown: 0,
    shotActive: new Uint8Array(MAX_BUSTER_SHOTS),
    shotX: new Float32Array(MAX_BUSTER_SHOTS),
    shotY: new Float32Array(MAX_BUSTER_SHOTS),
    shotZ: new Float32Array(MAX_BUSTER_SHOTS),
    shotVx: new Float32Array(MAX_BUSTER_SHOTS),
    shotVz: new Float32Array(MAX_BUSTER_SHOTS),
    shotDmg: new Float32Array(MAX_BUSTER_SHOTS),
    shotRadius: new Float32Array(MAX_BUSTER_SHOTS),
    shotLife: new Float32Array(MAX_BUSTER_SHOTS),
    shotPierce: new Uint8Array(MAX_BUSTER_SHOTS),
    shotElem: new Uint8Array(MAX_BUSTER_SHOTS),
    shotBoomerang: new Uint8Array(MAX_BUSTER_SHOTS),
    shotChargeLv: new Uint8Array(MAX_BUSTER_SHOTS),
    shotReturning: new Uint8Array(MAX_BUSTER_SHOTS),
    shotHitIds: Array.from({length: MAX_BUSTER_SHOTS}, () => new Set<string>()),
  };
}

export function unlockArsenalWeapon(arsenal: BlasterArsenalState, wpnId: number): boolean {
  if (wpnId < 0 || wpnId > 3) return false;
  const bit = 1 << wpnId;
  const wasLocked = (arsenal.unlockedMask & bit) === 0;
  arsenal.unlockedMask |= bit;
  arsenal.wpnEnergy[wpnId] = MAX_WPN_ENERGY;
  return wasLocked;
}

export function refillArsenalEnergy(arsenal: BlasterArsenalState, amount = MAX_WPN_ENERGY): void {
  for (let i = 0; i < 4; i++) {
    arsenal.wpnEnergy[i] = Math.min(MAX_WPN_ENERGY, arsenal.wpnEnergy[i] + amount);
  }
}

export function selectArsenalWeapon(arsenal: BlasterArsenalState, wpnId: number): boolean {
  if (wpnId < 0 || wpnId > 3) return false;
  if ((arsenal.unlockedMask & (1 << wpnId)) === 0) return false;
  arsenal.equippedWpn = wpnId;
  return true;
}

export function cycleArsenalWeapon(arsenal: BlasterArsenalState): number {
  let next = (arsenal.equippedWpn + 1) & 3;
  for (let tries = 0; tries < 4; tries++) {
    if ((arsenal.unlockedMask & (1 << next)) !== 0) {
      arsenal.equippedWpn = next;
      return next;
    }
    next = (next + 1) & 3;
  }
  return arsenal.equippedWpn;
}

export function getBusterChargeLevel(arsenal: BlasterArsenalState): 0 | 1 | 2 {
  if (arsenal.busterChargeSec >= 1.15) return 2;
  if (arsenal.busterChargeSec >= 0.45) return 1;
  return 0;
}

export interface SpawnShotResult {
  fired: boolean;
  wpnId: number;
  chargeLv: 0 | 1 | 2;
  shieldToggled?: boolean;
  shieldActive?: boolean;
  recoil?: number;
  noEnergy?: boolean;
}

function allocSlot(arsenal: BlasterArsenalState): number {
  for (let i = 0; i < MAX_BUSTER_SHOTS; i++) {
    if (arsenal.shotActive[i] === 0) return i;
  }
  return -1;
}

export function fireEquippedArsenal(
  arsenal: BlasterArsenalState,
  x: number,
  y: number,
  z: number,
  dirX: number,
  dirZ: number,
  forceLv?: 0 | 1 | 2,
): SpawnShotResult {
  const len = Math.hypot(dirX, dirZ) || 1;
  const nx = dirX / len;
  const nz = dirZ / len;
  const wpn = arsenal.equippedWpn;

  if (wpn === WPN_DAWN_BUSTER) {
    const lv: 0 | 1 | 2 = forceLv ?? getBusterChargeLevel(arsenal);
    const slot = allocSlot(arsenal);
    if (slot < 0) return {fired: false, wpnId: wpn, chargeLv: lv};
    const spd = lv === 2 ? 24.0 : lv === 1 ? 19.0 : 15.5;
    const dmg = lv === 2 ? 54.0 : lv === 1 ? 26.0 : 11.0;
    const rad = lv === 2 ? 0.78 : lv === 1 ? 0.48 : 0.3;
    const prc = lv === 2 ? 5 : lv === 1 ? 2 : 1;

    arsenal.shotActive[slot] = 1;
    arsenal.shotX[slot] = x + nx * 0.65;
    arsenal.shotY[slot] = y;
    arsenal.shotZ[slot] = z + nz * 0.65;
    arsenal.shotVx[slot] = nx * spd;
    arsenal.shotVz[slot] = nz * spd;
    arsenal.shotDmg[slot] = dmg;
    arsenal.shotRadius[slot] = rad;
    arsenal.shotLife[slot] = 1.4;
    arsenal.shotPierce[slot] = prc;
    arsenal.shotElem[slot] = ELEM_PLASMA;
    arsenal.shotBoomerang[slot] = 0;
    arsenal.shotChargeLv[slot] = lv;
    arsenal.shotReturning[slot] = 0;
    arsenal.shotHitIds[slot].clear();
    arsenal.fireCooldown = lv === 2 ? 0.28 : 0.16;
    return {
      fired: true,
      wpnId: wpn,
      chargeLv: lv,
      recoil: lv === 2 ? 0.9 : 0,
    };
  }

  if (wpn === WPN_MONOLITH_SAW) {
    if (arsenal.wpnEnergy[WPN_MONOLITH_SAW] < 2.0) {
      return {fired: false, wpnId: wpn, chargeLv: 0, noEnergy: true};
    }
    const slot = allocSlot(arsenal);
    if (slot < 0) return {fired: false, wpnId: wpn, chargeLv: 0};
    arsenal.wpnEnergy[WPN_MONOLITH_SAW] = Math.max(0, arsenal.wpnEnergy[WPN_MONOLITH_SAW] - 2.0);
    arsenal.shotActive[slot] = 1;
    arsenal.shotX[slot] = x + nx * 0.7;
    arsenal.shotY[slot] = y;
    arsenal.shotZ[slot] = z + nz * 0.7;
    arsenal.shotVx[slot] = nx * 17.0;
    arsenal.shotVz[slot] = nz * 17.0;
    arsenal.shotDmg[slot] = 32.0;
    arsenal.shotRadius[slot] = 0.68;
    arsenal.shotLife[slot] = 1.85;
    arsenal.shotPierce[slot] = 8;
    arsenal.shotElem[slot] = ELEM_TIMBER;
    arsenal.shotBoomerang[slot] = 1;
    arsenal.shotChargeLv[slot] = 1;
    arsenal.shotReturning[slot] = 0;
    arsenal.shotHitIds[slot].clear();
    arsenal.fireCooldown = 0.24;
    return {fired: true, wpnId: wpn, chargeLv: 1};
  }

  if (wpn === WPN_AMBER_SHIELD) {
    if (!arsenal.shieldOrbitActive) {
      if (arsenal.wpnEnergy[WPN_AMBER_SHIELD] < 4.0) {
        return {fired: false, wpnId: wpn, chargeLv: 0, noEnergy: true};
      }
      arsenal.wpnEnergy[WPN_AMBER_SHIELD] = Math.max(0, arsenal.wpnEnergy[WPN_AMBER_SHIELD] - 4.0);
      arsenal.shieldOrbitActive = true;
    } else {
      arsenal.shieldOrbitActive = false;
    }
    arsenal.fireCooldown = 0.25;
    return {
      fired: true,
      wpnId: wpn,
      chargeLv: 0,
      shieldToggled: true,
      shieldActive: arsenal.shieldOrbitActive,
    };
  }

  if (wpn === WPN_SYNAPSE_CHAIN) {
    if (arsenal.wpnEnergy[WPN_SYNAPSE_CHAIN] < 3.0) {
      return {fired: false, wpnId: wpn, chargeLv: 0, noEnergy: true};
    }
    const slot = allocSlot(arsenal);
    if (slot < 0) return {fired: false, wpnId: wpn, chargeLv: 0};
    arsenal.wpnEnergy[WPN_SYNAPSE_CHAIN] = Math.max(0, arsenal.wpnEnergy[WPN_SYNAPSE_CHAIN] - 3.0);
    arsenal.shotActive[slot] = 1;
    arsenal.shotX[slot] = x + nx * 0.7;
    arsenal.shotY[slot] = y;
    arsenal.shotZ[slot] = z + nz * 0.7;
    arsenal.shotVx[slot] = nx * 22.0;
    arsenal.shotVz[slot] = nz * 22.0;
    arsenal.shotDmg[slot] = 38.0;
    arsenal.shotRadius[slot] = 0.56;
    arsenal.shotLife[slot] = 1.15;
    arsenal.shotPierce[slot] = 3;
    arsenal.shotElem[slot] = ELEM_SHADOW;
    arsenal.shotBoomerang[slot] = 0;
    arsenal.shotChargeLv[slot] = 2;
    arsenal.shotReturning[slot] = 0;
    arsenal.shotHitIds[slot].clear();
    arsenal.fireCooldown = 0.22;
    return {fired: true, wpnId: wpn, chargeLv: 2};
  }

  return {fired: false, wpnId: wpn, chargeLv: 0};
}

export function resetBlasterArsenal(arsenal: BlasterArsenalState): void {
  arsenal.busterChargeSec = 0;
  arsenal.shieldOrbitActive = false;
  arsenal.shieldOrbitRad = 0;
  arsenal.fireCooldown = 0;
  arsenal.shieldTickCd = 0;
  arsenal.shotActive.fill(0);
  for (let i = 0; i < MAX_BUSTER_SHOTS; i++) {
    arsenal.shotHitIds[i].clear();
  }
}
