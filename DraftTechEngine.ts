/**
 * Cross-System Roguelite Tech Draft & Mutation Engine for Help! My Village!
 *
 * 12 stackable Tech upgrades (Lv 0 -> 5) rolled in 3-card weighted drafts
 * (Common 1.0x, Rare 1.4x, Heroic 1.9x, Mythic 2.6x) with 3 auto-unlocked
 * Keystone Synergies and zero-allocation runtime mutation pools.
 */

export const TECH_DRAFT_COUNT = 12;
export const DRAFT_HAND_SIZE = 3;
export const MAX_CLUSTER_BOMBLETS = 36;
export const MAX_LIGHTNING_ARCS = 24;
export const MAX_DASH_DECOYS = 8;

export type DraftRarity = 0 | 1 | 2 | 3; // 0=Common, 1=Rare, 2=Heroic, 3=Mythic

export const RARITY_META: Readonly<
  Record<DraftRarity, {name: string; mult: number; color: string; border: string; bg: string}>
> = {
  0: {
    name: 'Common',
    mult: 1.0,
    color: '#e7e5e4',
    border: '#a8a29e',
    bg: 'rgba(28, 25, 23, 0.94)',
  },
  1: {
    name: 'Rare',
    mult: 1.4,
    color: '#7dd3fc',
    border: '#38bdf8',
    bg: 'rgba(12, 34, 48, 0.94)',
  },
  2: {
    name: 'Heroic',
    mult: 1.9,
    color: '#d8b4fe',
    border: '#a855f7',
    bg: 'rgba(38, 18, 56, 0.94)',
  },
  3: {
    name: 'Mythic',
    mult: 2.6,
    color: '#fde047',
    border: '#facc15',
    bg: 'rgba(54, 38, 12, 0.96)',
  },
};

export const TECH_VOLT_TETHER = 0;
export const TECH_EMBER_CLUSTER = 1;
export const TECH_CHORD_WIDEN = 2;
export const TECH_CHORD_SIPHON = 3;
export const TECH_BUSTER_TURBO = 4;
export const TECH_SPIN_VORTEX = 5;
export const TECH_SPARK_ECHO = 6;
export const TECH_SYNAPSE_OVERDRIVE = 7;
export const TECH_DASH_DECOY = 8;
export const TECH_AMBER_CAPACITOR = 9;
export const TECH_SAW_RICOCHET = 10;
export const TECH_DAWN_SUPERNOVA = 11;

export const SYN_STORM_TETHER = 1 << 0;
export const SYN_EMBER_RAIL = 1 << 1;
export const SYN_HYPER_BREAKER = 1 << 2;

export interface DraftTechDef {
  readonly id: number;
  readonly name: string;
  readonly tag: string;
  readonly color: string;
  readonly maxLevel: number;
  readonly description: string;
  readonly statHint: string;
}

export const DRAFT_TECH_DEFS: readonly DraftTechDef[] = [
  {
    id: TECH_VOLT_TETHER,
    name: 'Volt Tether',
    tag: 'Lightning',
    color: '#38bdf8',
    maxLevel: 5,
    description: 'Boomerang & AIM hits arc chain-lightning to nearby foes and recharge Glass Cells.',
    statHint: '+16.5 arc dmg & +1 jump/rank',
  },
  {
    id: TECH_EMBER_CLUSTER,
    name: 'Sunburst Sparkles',
    tag: 'Solar',
    color: '#fb923c',
    maxLevel: 5,
    description: 'Dawnbreaker & charged shots pop cheerful radial sparkle puffs on contact.',
    statHint: '3–7 sparkles · +9.5 pop/rank',
  },
  {
    id: TECH_CHORD_WIDEN,
    name: 'Aurora Ribbon',
    tag: 'Companion',
    color: '#22d3ee',
    maxLevel: 5,
    description: 'Links Sonshine & The Universe with a wider shimmering ribbon that zaps crossing gnomes.',
    statHint: '+0.34m width · +11.5 power/rank',
  },
  {
    id: TECH_CHORD_SIPHON,
    name: 'Ribbon Siphon',
    tag: 'Companion',
    color: '#a78bfa',
    maxLevel: 5,
    description: 'Gnomes fizzed by the Aurora Ribbon refill Sunbeam Rush & Focus.',
    statHint: '+4.8 Rush/s per fizzed gnome',
  },
  {
    id: TECH_BUSTER_TURBO,
    name: 'Buster Turbo',
    tag: 'Arsenal',
    color: '#60a5fa',
    maxLevel: 5,
    description: 'Speeds up Dawn Buster charge tiers and grants extra shot piercing.',
    statHint: '+24% charge rate · +1 pierce',
  },
  {
    id: TECH_SPIN_VORTEX,
    name: 'Sunsteel Vortex',
    tag: 'Swirl',
    color: '#fbbf24',
    maxLevel: 5,
    description: 'Sunsteel Swing & Dawnbreaker swirl nearby gnomes & Gene Orbs gently inward.',
    statHint: '+11.5 pull force/rank',
  },
  {
    id: TECH_SPARK_ECHO,
    name: 'Emberstep Echo',
    tag: 'Mobility',
    color: '#f97316',
    maxLevel: 5,
    description: 'Zipping leaves warm sparkling trails that fizz chasing gnomes.',
    statHint: '+22 trail zap/rank',
  },
  {
    id: TECH_SYNAPSE_OVERDRIVE,
    name: 'Synapse Overdrive',
    tag: 'Plasma',
    color: '#67e8f9',
    maxLevel: 5,
    description: 'Speeds up Glass Cell glow and sends extra lightning sparkles on charged shots.',
    statHint: '+28% pulse speed · +2 sparks',
  },
  {
    id: TECH_DASH_DECOY,
    name: 'Fizz Decoy',
    tag: 'Mobility',
    color: '#818cf8',
    maxLevel: 5,
    description: 'Emberstep leaves a bubbly fizz decoy that pops into stars after 1.1s.',
    statHint: '+22 pop power/rank',
  },
  {
    id: TECH_AMBER_CAPACITOR,
    name: 'Amber Capacitor',
    tag: 'Defense',
    color: '#f59e0b',
    maxLevel: 5,
    description: 'Big bumps & Barrier pops send out a dizzy star ring around your hero.',
    statHint: '+1.5s dizzy pulse · +pop/rank',
  },
  {
    id: TECH_SAW_RICOCHET,
    name: 'Saw Ricochet',
    tag: 'Gadget',
    color: '#4ade80',
    maxLevel: 5,
    description: 'Boosts Starfall Saw & Buster power and adds a 25% bounce boost.',
    statHint: '+25% bounce/return power',
  },
  {
    id: TECH_DAWN_SUPERNOVA,
    name: 'Dawn Supernova',
    tag: 'Solar',
    color: '#fde047',
    maxLevel: 5,
    description: 'Dawnbreaker refills Sunbeam Rush and leaves a shimmering sun ring.',
    statHint: '+12.5 Rush refund (max 55)',
  },
];

export interface SynergyDef {
  readonly flag: number;
  readonly name: string;
  readonly pair: readonly [number, number];
  readonly pairNames: string;
  readonly color: string;
  readonly description: string;
}

export const KEYSTONE_SYNERGIES: readonly SynergyDef[] = [
  {
    flag: SYN_STORM_TETHER,
    name: 'Storm Tether',
    pair: [TECH_VOLT_TETHER, TECH_CHORD_WIDEN],
    pairNames: 'Volt Tether + Aurora Ribbon',
    color: '#38bdf8',
    description: 'Your flying Sunsteel Boomerang pulls a shimmering 3rd Aurora Ribbon from the hero!',
  },
  {
    flag: SYN_EMBER_RAIL,
    name: 'Sunburst Trail',
    pair: [TECH_EMBER_CLUSTER, TECH_SYNAPSE_OVERDRIVE],
    pairNames: 'Sunburst Sparkles + Synapse Overdrive',
    color: '#fb923c',
    description: 'Emberstep dashes automatically trail free sparkling Sunburst puffs behind you!',
  },
  {
    flag: SYN_HYPER_BREAKER,
    name: 'Hyper Breaker',
    pair: [TECH_BUSTER_TURBO, TECH_DAWN_SUPERNOVA],
    pairNames: 'Buster Turbo + Dawn Supernova',
    color: '#fde047',
    description: 'Lv. 2 Dawn Buster shots pop mini-Dawnbreaker star waves on impact!',
  },
];

export interface MutatedStats {
  hookLightningDmg: number;
  hookChainTargets: number;
  hookChainRange: number;
  clusterCount: number;
  clusterDmg: number;
  clusterSpreadSpd: number;
  chordHalfWidth: number;
  chordDps: number;
  chordFurySiphon: number;
  busterChargeRate: number;
  busterBonusPierce: number;
  spinPullForce: number;
  sparkEchoDmg: number;
  synapsePacketMult: number;
  synapseArcBolts: number;
  dashDecoyDmg: number;
  etankEmpDmg: number;
  sawBounceMult: number;
  dawnFuryRefund: number;
  activeSynergies: number;
}

export interface DraftCardView {
  slot: number;
  techId: number;
  rarity: DraftRarity;
  potencyMult: number;
  currentLevel: number;
  completesSynergy?: string;
}

export interface DraftPersistState {
  levels: number[];
  potency: number[];
  pendingTokens: number;
  rerollTokens: number;
  nextMilestone: number;
  totalPicks: number;
}

export interface DraftHudSnapshot {
  pendingTokens: number;
  rerollTokens: number;
  nextMilestone: number;
  totalPicks: number;
  levels: number[];
  potency: number[];
  hand: DraftCardView[];
  activeSynergies: number;
  synapsePacketMult: number;
}

export function createInitialDraftPersist(): DraftPersistState {
  return {
    levels: new Array<number>(TECH_DRAFT_COUNT).fill(0),
    potency: new Array<number>(TECH_DRAFT_COUNT).fill(0),
    pendingTokens: 1, // 1 free opening Draft ready on HUD!
    rerollTokens: 2,
    nextMilestone: 60,
    totalPicks: 0,
  };
}

export function sanitizeDraftPersist(raw: Partial<DraftPersistState> | null | undefined): DraftPersistState {
  const base = createInitialDraftPersist();
  if (!raw || typeof raw !== 'object') return base;
  const levels = Array.from({length: TECH_DRAFT_COUNT}, (_, i) => {
    const v = Number(raw.levels?.[i]);
    return Number.isFinite(v) ? Math.min(5, Math.max(0, Math.floor(v))) : 0;
  });
  const potency = Array.from({length: TECH_DRAFT_COUNT}, (_, i) => {
    const v = Number(raw.potency?.[i]);
    return Number.isFinite(v) ? Math.min(20, Math.max(0, v)) : 0;
  });
  const pending = Number(raw.pendingTokens);
  const rerolls = Number(raw.rerollTokens);
  const milestone = Number(raw.nextMilestone);
  const picks = Number(raw.totalPicks);
  return {
    levels,
    potency,
    pendingTokens: Number.isFinite(pending) ? Math.min(20, Math.max(0, Math.floor(pending))) : base.pendingTokens,
    rerollTokens: Number.isFinite(rerolls) ? Math.min(10, Math.max(0, Math.floor(rerolls))) : base.rerollTokens,
    nextMilestone: Number.isFinite(milestone) ? Math.max(40, Math.floor(milestone)) : base.nextMilestone,
    totalPicks: Number.isFinite(picks) ? Math.max(0, Math.floor(picks)) : 0,
  };
}

export function computeMutatedStats(levels: readonly number[], potency: readonly number[]): MutatedStats {
  const lvHook = levels[TECH_VOLT_TETHER] ?? 0;
  const pHook = potency[TECH_VOLT_TETHER] ?? 0;
  const lvClust = levels[TECH_EMBER_CLUSTER] ?? 0;
  const pClust = potency[TECH_EMBER_CLUSTER] ?? 0;
  const pWide = potency[TECH_CHORD_WIDEN] ?? 0;
  const pSiph = potency[TECH_CHORD_SIPHON] ?? 0;
  const lvBuster = levels[TECH_BUSTER_TURBO] ?? 0;
  const pBuster = potency[TECH_BUSTER_TURBO] ?? 0;
  const pSpin = potency[TECH_SPIN_VORTEX] ?? 0;
  const pEcho = potency[TECH_SPARK_ECHO] ?? 0;
  const lvSyn = levels[TECH_SYNAPSE_OVERDRIVE] ?? 0;
  const pSyn = potency[TECH_SYNAPSE_OVERDRIVE] ?? 0;
  const pDecoy = potency[TECH_DASH_DECOY] ?? 0;
  const pEmp = potency[TECH_AMBER_CAPACITOR] ?? 0;
  const lvSaw = levels[TECH_SAW_RICOCHET] ?? 0;
  const pSaw = potency[TECH_SAW_RICOCHET] ?? 0;
  const pDawn = potency[TECH_DAWN_SUPERNOVA] ?? 0;

  let activeSynergies = 0;
  if (lvHook > 0 && (levels[TECH_CHORD_WIDEN] ?? 0) > 0) activeSynergies |= SYN_STORM_TETHER;
  if (lvClust > 0 && lvSyn > 0) activeSynergies |= SYN_EMBER_RAIL;
  if (lvBuster > 0 && (levels[TECH_DAWN_SUPERNOVA] ?? 0) > 0) activeSynergies |= SYN_HYPER_BREAKER;

  return {
    hookLightningDmg: lvHook === 0 ? 0 : 18 + pHook * 16.5,
    hookChainTargets: lvHook === 0 ? 0 : Math.min(6, 1 + lvHook),
    hookChainRange: 4.6 + lvHook * 0.85,
    clusterCount: lvClust === 0 ? 0 : Math.min(7, 2 + lvClust),
    clusterDmg: 14 + pClust * 9.5,
    clusterSpreadSpd: 6.2 + lvClust * 0.8,
    chordHalfWidth: 0.85 + pWide * 0.34,
    chordDps: (levels[TECH_CHORD_WIDEN] ?? 0) > 0 ? 14 + pWide * 11.5 : 0,
    chordFurySiphon: pSiph * 4.8,
    busterChargeRate: 1 + pBuster * 0.24,
    busterBonusPierce: lvBuster,
    spinPullForce: pSpin * 11.5,
    sparkEchoDmg: pEcho * 22,
    synapsePacketMult: 1 + pSyn * 0.28,
    synapseArcBolts: lvSyn * 2,
    dashDecoyDmg: pDecoy * 22,
    etankEmpDmg: pEmp * 28,
    sawBounceMult: lvSaw === 0 ? 1 : 1 + 0.25 + pSaw * 0.14,
    dawnFuryRefund: Math.min(55, pDawn * 12.5),
    activeSynergies,
  };
}

function findPotentialSynergy(techId: number, levels: readonly number[]): string | undefined {
  for (const syn of KEYSTONE_SYNERGIES) {
    if (syn.pair[0] === techId && (levels[syn.pair[1]] ?? 0) > 0 && (levels[techId] ?? 0) === 0) {
      return syn.name;
    }
    if (syn.pair[1] === techId && (levels[syn.pair[0]] ?? 0) > 0 && (levels[techId] ?? 0) === 0) {
      return syn.name;
    }
  }
  return undefined;
}

export function rollDraftHand(state: DraftPersistState): DraftCardView[] {
  const hand: DraftCardView[] = [];
  const chosenIds: number[] = [];
  const luckBonus = Math.min(0.14, state.totalPicks * 0.015);

  for (let slot = 0; slot < DRAFT_HAND_SIZE; slot++) {
    let tid = Math.floor(Math.random() * TECH_DRAFT_COUNT);
    for (let guard = 0; guard < TECH_DRAFT_COUNT * 2; guard++) {
      const def = DRAFT_TECH_DEFS[tid];
      const maxed = (state.levels[tid] ?? 0) >= def.maxLevel;
      if (!maxed && !chosenIds.includes(tid)) break;
      tid = (tid + 1) % TECH_DRAFT_COUNT;
    }
    chosenIds.push(tid);

    const roll = Math.random() + luckBonus;
    const rarity: DraftRarity =
      roll >= 0.94 ? 3 : roll >= 0.78 ? 2 : roll >= 0.48 ? 1 : 0;
    const meta = RARITY_META[rarity];

    hand.push({
      slot,
      techId: tid,
      rarity,
      potencyMult: meta.mult,
      currentLevel: state.levels[tid] ?? 0,
      completesSynergy: findPotentialSynergy(tid, state.levels),
    });
  }
  return hand;
}

export function syncDraftMilestones(state: DraftPersistState, researchPoints: number): boolean {
  let awarded = false;
  while (researchPoints >= state.nextMilestone) {
    state.pendingTokens += 1;
    const step = 40 + state.totalPicks * 15;
    state.nextMilestone += step;
    awarded = true;
  }
  return awarded;
}

export function buildDraftHudSnapshot(
  state: DraftPersistState,
  hand: readonly DraftCardView[],
): DraftHudSnapshot {
  const stats = computeMutatedStats(state.levels, state.potency);
  return {
    pendingTokens: state.pendingTokens,
    rerollTokens: state.rerollTokens,
    nextMilestone: state.nextMilestone,
    totalPicks: state.totalPicks,
    levels: [...state.levels],
    potency: [...state.potency],
    hand: hand.map((c) => ({...c})),
    activeSynergies: stats.activeSynergies,
    synapsePacketMult: stats.synapsePacketMult,
  };
}

/** Zero-allocation transient mutation runtime pools kept in a mutable ref inside `Game.tsx`. */
export interface TechMutationPools {
  clustActive: Uint8Array;
  clustX: Float32Array;
  clustY: Float32Array;
  clustZ: Float32Array;
  clustVx: Float32Array;
  clustVz: Float32Array;
  clustFuse: Float32Array;
  arcActive: Uint8Array;
  arcX0: Float32Array;
  arcZ0: Float32Array;
  arcX1: Float32Array;
  arcZ1: Float32Array;
  arcTtl: Float32Array;
  arcCursor: number;
  decoyActive: Uint8Array;
  decoyX: Float32Array;
  decoyY: Float32Array;
  decoyZ: Float32Array;
  decoyTtl: Float32Array;
  railMineTimer: number;
  sparkEchoTimer: number;
  chordTickCd: number;
  prevBarrierHp: number;
}

export function createTechMutationPools(): TechMutationPools {
  return {
    clustActive: new Uint8Array(MAX_CLUSTER_BOMBLETS),
    clustX: new Float32Array(MAX_CLUSTER_BOMBLETS),
    clustY: new Float32Array(MAX_CLUSTER_BOMBLETS),
    clustZ: new Float32Array(MAX_CLUSTER_BOMBLETS),
    clustVx: new Float32Array(MAX_CLUSTER_BOMBLETS),
    clustVz: new Float32Array(MAX_CLUSTER_BOMBLETS),
    clustFuse: new Float32Array(MAX_CLUSTER_BOMBLETS),
    arcActive: new Uint8Array(MAX_LIGHTNING_ARCS),
    arcX0: new Float32Array(MAX_LIGHTNING_ARCS),
    arcZ0: new Float32Array(MAX_LIGHTNING_ARCS),
    arcX1: new Float32Array(MAX_LIGHTNING_ARCS),
    arcZ1: new Float32Array(MAX_LIGHTNING_ARCS),
    arcTtl: new Float32Array(MAX_LIGHTNING_ARCS),
    arcCursor: 0,
    decoyActive: new Uint8Array(MAX_DASH_DECOYS),
    decoyX: new Float32Array(MAX_DASH_DECOYS),
    decoyY: new Float32Array(MAX_DASH_DECOYS),
    decoyZ: new Float32Array(MAX_DASH_DECOYS),
    decoyTtl: new Float32Array(MAX_DASH_DECOYS),
    railMineTimer: 0,
    sparkEchoTimer: 0,
    chordTickCd: 0,
    prevBarrierHp: 0,
  };
}

export function spawnClusterRing(
  pools: TechMutationPools,
  ox: number,
  oy: number,
  oz: number,
  count: number,
  spreadSpd: number,
): void {
  if (count <= 0) return;
  const stepAng = (Math.PI * 2) / Math.max(1, count);
  for (let k = 0; k < count; k++) {
    const ang = k * stepAng + 0.35;
    for (let slot = 0; slot < MAX_CLUSTER_BOMBLETS; slot++) {
      if (pools.clustActive[slot] === 0) {
        pools.clustActive[slot] = 1;
        pools.clustX[slot] = ox;
        pools.clustY[slot] = oy + 0.45;
        pools.clustZ[slot] = oz;
        pools.clustVx[slot] = Math.cos(ang) * spreadSpd;
        pools.clustVz[slot] = Math.sin(ang) * spreadSpd;
        pools.clustFuse[slot] = 0.42 + k * 0.04;
        break;
      }
    }
  }
}

export function pushLightningArc(
  pools: TechMutationPools,
  x0: number,
  z0: number,
  x1: number,
  z1: number,
): void {
  const idx = pools.arcCursor;
  pools.arcCursor = (pools.arcCursor + 1) % MAX_LIGHTNING_ARCS;
  pools.arcActive[idx] = 1;
  pools.arcX0[idx] = x0;
  pools.arcZ0[idx] = z0;
  pools.arcX1[idx] = x1;
  pools.arcZ1[idx] = z1;
  pools.arcTtl[idx] = 0.18;
}

export function spawnDashDecoy(
  pools: TechMutationPools,
  x: number,
  y: number,
  z: number,
): void {
  for (let i = 0; i < MAX_DASH_DECOYS; i++) {
    if (pools.decoyActive[i] === 0) {
      pools.decoyActive[i] = 1;
      pools.decoyX[i] = x;
      pools.decoyY[i] = y;
      pools.decoyZ[i] = z;
      pools.decoyTtl[i] = 1.1;
      return;
    }
  }
}
