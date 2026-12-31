import {MusicTrack} from './utils/helper';
import type {
  ChroniclerDef,
  ChroniclerId,
  DifficultyDef,
  DifficultyId,
  EnemyKind,
  GearTierInfo,
  KittyId,
  KittyPowerRankDef,
  RelicDef,
  RelicId,
  SpecializationDef,
  SpecializationId,
  TechDef,
  TechId,
} from './types';

/** Centralized visual theme reinforcing the sunlit autumn diorama RPG aesthetic. */
export const THEME = {
  fontDisplay: "'Cinzel', Georgia, serif",
  fontBody: "'Crimson Pro', Georgia, serif",
  bgDeep: '#1d1612',
  panelBg: '#231a14',
  panelBorder: '#b88b4a',
  accentGold: '#f2bd5c',
  accentCrimson: '#b3282d',
  accentEmerald: '#2f7a49',
  accentFocus: '#38bdf8',
  textPrimary: '#f7ecd6',
  textMuted: '#c8b493',
  buttonRadius: '0.625rem',
};

/** Total number of scaling world acts. */
export const TOTAL_ACTS = 3;

/** Three procedural event Chroniclers tuned for relaxed, organic MMORPG pacing. */
export const CHRONICLER_DEFS: Record<ChroniclerId, ChroniclerDef> = {
  steady_hearth: {
    id: 'steady_hearth',
    name: 'Steady Hearth',
    tagline: 'Relaxed organic open-world pacing',
    eventIntervalMin: 58,
    eventIntervalMax: 84,
    badEventWeight: 0.34,
    color: '#f5bd5c',
  },
  quiet_lantern: {
    id: 'quiet_lantern',
    name: 'Quiet Lantern',
    tagline: 'Peaceful exploration & recovery',
    eventIntervalMin: 78,
    eventIntervalMax: 112,
    badEventWeight: 0.2,
    color: '#86efac',
  },
  wild_gale: {
    id: 'wild_gale',
    name: 'Wild Gale',
    tagline: 'Lively frontier surprises',
    eventIntervalMin: 36,
    eventIntervalMax: 56,
    badEventWeight: 0.46,
    color: '#7dd3fc',
  },
};

export const CHRONICLER_ORDER: readonly ChroniclerId[] = [
  'steady_hearth',
  'quiet_lantern',
  'wild_gale',
];

/** Six difficulty presets scaling event severity, enemy stats, and renown rewards. */
export const DIFFICULTY_DEFS: Record<DifficultyId, DifficultyDef> = {
  peaceful: {
    id: 'peaceful',
    name: 'Peaceful',
    enemyScale: 0.65,
    eventRateMult: 0.6,
    scoreMult: 0.75,
    color: '#86efac',
  },
  gentle: {
    id: 'gentle',
    name: 'Gentle',
    enemyScale: 0.82,
    eventRateMult: 0.8,
    scoreMult: 0.9,
    color: '#a3e635',
  },
  standard: {
    id: 'standard',
    name: 'Frontier',
    enemyScale: 1.0,
    eventRateMult: 1.0,
    scoreMult: 1.0,
    color: '#facc15',
  },
  challenging: {
    id: 'challenging',
    name: 'Strife',
    enemyScale: 1.2,
    eventRateMult: 1.18,
    scoreMult: 1.2,
    color: '#fb923c',
  },
  harsh: {
    id: 'harsh',
    name: 'Tempest',
    enemyScale: 1.4,
    eventRateMult: 1.35,
    scoreMult: 1.4,
    color: '#f87171',
  },
  relentless: {
    id: 'relentless',
    name: 'Relentless',
    enemyScale: 1.65,
    eventRateMult: 1.55,
    scoreMult: 1.75,
    color: '#ef4444',
  },
};

export const DIFFICULTY_ORDER: readonly DifficultyId[] = [
  'peaceful',
  'gentle',
  'standard',
  'challenging',
  'harsh',
  'relentless',
];

/** Research Station tech tree from village craft to starlight frontier beacon. */
export const TECH_DEFS: Record<TechId, TechDef> = {
  herbalism: {
    id: 'herbalism',
    name: 'Herbal Medicine',
    cost: 25,
    goldCost: 20,
    shortEffect: 'Tonics +25%',
    description: 'Tonics heal +25% more HP and lift Village Morale when used.',
    color: '#4ade80',
  },
  masonry: {
    id: 'masonry',
    name: 'Sunburst Turrets',
    cost: 45,
    goldCost: 35,
    shortEffect: 'Auto-Defense',
    description: 'Village lantern posts gently bop mischievous garden gnomes wandering near the square.',
    color: '#fb923c',
  },
  windmills: {
    id: 'windmills',
    name: 'Solar Windmills',
    cost: 70,
    goldCost: 50,
    shortEffect: '+65% Focus',
    description: 'Boosts passive Focus regen by +65% and calms Ashfall weather penalties.',
    color: '#38bdf8',
  },
  beacon: {
    id: 'beacon',
    name: 'Starlight Beacon',
    cost: 100,
    goldCost: 75,
    shortEffect: 'Escape Finale',
    description: 'Activate the 15-stage Beacon Startup in the square to summon extraction & win!',
    color: '#e879f9',
  },
};

export const TECH_ORDER: readonly TechId[] = ['herbalism', 'masonry', 'windmills', 'beacon'];

/** Specialization Talent Paths selectable at the Skill Shrine. */
export const SPEC_DEFS: Record<Exclude<SpecializationId, 'none'>, SpecializationDef> = {
  sunblade: {
    id: 'sunblade',
    name: 'Sunblade',
    tag: 'Burn · Chain Sparks',
    color: '#fb923c',
    accent: '#9a3412',
    description:
      'Sunsteel Slash ignites Burn on hit, and critical strikes chain golden sparks to nearby foes.',
  },
  hearthguard: {
    id: 'hearthguard',
    name: 'Hearthguard',
    tag: 'Barrier · Reflect',
    color: '#f59e0b',
    accent: '#92400e',
    description:
      'Dawnbreaker wraps you in an Ember Barrier absorbing 38% Max HP and reflecting damage with Burn.',
  },
  galewalker: {
    id: 'galewalker',
    name: 'Galewalker',
    tag: 'Fast Dash · Storm',
    color: '#38bdf8',
    accent: '#075985',
    description:
      '40% faster Emberstep leaves a shocking lightning trail, and Jump-Slam triggers a double shockwave.',
  },
};

export const SPEC_ORDER: readonly Exclude<SpecializationId, 'none'>[] = [
  'sunblade',
  'hearthguard',
  'galewalker',
];

/** Maximum equipable relic trinket slots. */
export const MAX_EQUIPPED_RELICS = 2;

/** Unique equipable boss & secret vault relic trinkets. */
export const RELIC_DEFS: Record<RelicId, RelicDef> = {
  bramble_fang: {
    id: 'bramble_fang',
    name: "Arch-Gardener's Trowel",
    source: 'Gnome Arch-Gardener (Act I)',
    shortEffect: 'Crit Restore',
    description: 'Critical strikes restore 12% Max HP (min 8 HP) in a burst of emerald sap.',
    color: '#4ade80',
    accent: '#15803d',
  },
  twin_sun_seal: {
    id: 'twin_sun_seal',
    name: "Admiral's Twin Compass",
    source: 'Gnome Admiral (Act II)',
    shortEffect: 'Twin Dawnbreaker',
    description: 'Dawnbreaker triggers a delayed echo nova for 65% damage in a wider blast.',
    color: '#fde047',
    accent: '#b45309',
  },
  ashen_phoenix_ember: {
    id: 'ashen_phoenix_ember',
    name: "Emperor's Sun Seed",
    source: 'Emperor Gnominous (Act III)',
    shortEffect: 'Auto-Revive',
    description: 'Once per act, a knock-out blow bursts in warm flame and revives you at 55% HP.',
    color: '#fb923c',
    accent: '#b91c1c',
  },
  vault_magnet_charm: {
    id: 'vault_magnet_charm',
    name: 'Gilded Magnet Charm',
    source: 'Hidden Vault Chest',
    shortEffect: 'Gold Burst',
    description: 'Pulls drops from farther away and adds +35% magnetic gold bursts on bonks.',
    color: '#facc15',
    accent: '#a16207',
  },
  monolith_heart: {
    id: 'monolith_heart',
    name: 'Crown of the Colossus',
    source: 'Grand Gnome Colossus',
    shortEffect: 'Colossus Might',
    description: 'Grants +45 Max HP, +25% bonk power vs. Elite & Boss Gnomes, and wider dizzy stuns.',
    color: '#c084fc',
    accent: '#581c87',
  },
  tidecallers_shell: {
    id: 'tidecallers_shell',
    name: "Tidecaller's Shell",
    source: 'Elite & Pity Relic Drop',
    shortEffect: 'Extended Chill',
    description: 'Extends Tide Blade duration and lets Dawnbreaker chill gnomes to spark Steam Puffs.',
    color: '#38bdf8',
    accent: '#0369a1',
  },
  wardens_oath: {
    id: 'wardens_oath',
    name: "Warden's Oath",
    source: 'Elite & Pity Relic Drop',
    shortEffect: '+35 HP · +3 DEF',
    description: 'A cheerful vow granting +35 Max HP and +3 Defense against cheeky garden gnomes.',
    color: '#e2e8f0',
    accent: '#475569',
  },
  chronal_gear: {
    id: 'chronal_gear',
    name: 'Chronal Gear',
    source: 'Elite & Pity Relic Drop',
    shortEffect: 'Haste & Focus',
    description: 'Trims Emberstep cooldown by 20% and boosts passive Focus regeneration by +25%.',
    color: '#67e8f9',
    accent: '#0e7490',
  },
  emberweave_charm: {
    id: 'emberweave_charm',
    name: 'Emberweave Charm',
    source: 'Rare Relic Drop',
    shortEffect: '+25% Burn · +10% Crit',
    description: 'Woven ember threads boost Burn tick damage by 25% and add +10% critical chance.',
    color: '#fb7185',
    accent: '#9f1239',
  },
};

/** Ordered relic list for codex UI rendering. */
export const RELIC_ORDER: readonly RelicId[] = [
  'bramble_fang',
  'twin_sun_seal',
  'ashen_phoenix_ember',
  'vault_magnet_charm',
  'monolith_heart',
  'tidecallers_shell',
  'wardens_oath',
  'chronal_gear',
  'emberweave_charm',
];

/** Maps defeated bosses to their guaranteed relic trinket drop. */
export const BOSS_RELIC_DROPS: Partial<Record<EnemyKind, RelicId>> = {
  elder_bramble: 'bramble_fang',
  iron_captain: 'twin_sun_seal',
  ashen_warden: 'ashen_phoenix_ember',
  shadowed_monolith: 'monolith_heart',
};

/** Village Gnome Almanac catalog metadata with playful bios & telegraph cues. */
export const BESTIARY_ENTRIES: readonly {
  kind: EnemyKind;
  name: string;
  region: string;
  isBoss?: boolean;
  cue?: 'parry' | 'dodge' | 'boss';
  bio?: string;
}[] = [
  {kind: 'slime', name: 'Red-Cap Lawn Gnome', region: 'Amberwood Orchard', cue: 'dodge', bio: 'Bouncy ceramic garden scout that splits into tiny sprouts when bonked.'},
  {kind: 'sprite', name: 'Whirligig Pinwheel Gnome', region: 'Wilds & Keep', cue: 'dodge', bio: 'Zips in wide flanking arcs trailing sunlit pinwheel sparkles.'},
  {kind: 'archer', name: 'Acorn Slinger Gnome', region: 'All Regions', cue: 'dodge', bio: 'Polite sharpshooter that hops backward to toss glowing acorns.'},
  {kind: 'brigand', name: 'Wheelbarrow Lancer Gnome', region: 'All Regions', cue: 'parry', bio: 'Charges with a cyan starburst ring — Dash right on cue to PARRY!' },
  {kind: 'sentinel', name: 'Terracotta Spade Gnome', region: 'Old Mill & Keep', cue: 'dodge', bio: 'Sturdy ceramic defender wielding a heavy spade slam (watch orange ring!).'},
  {kind: 'healer', name: 'Moss Apothecary Gnome', region: 'All Regions', cue: 'dodge', bio: 'Waves an herbal watering can to heal hurt gnomes — bop it first!'},
  {kind: 'bomber', name: 'Seedling Bomber Gnome', region: 'Wilds & Outer Villages', cue: 'dodge', bio: 'Lobs bouncy pumpkin seed pods in high arcs — watch the orange splash ring!'},
  {kind: 'shieldbearer', name: 'Birdbath Knight Gnome', region: 'Mill, Keep & Bastion', cue: 'parry', bio: 'Blocks frontal bonks with a ceramic shield! Flank behind, stun, or Dawnbreaker.'},
  {kind: 'elder_bramble', name: 'Gnome Arch-Gardener', region: 'Act I Boss Gnome', isBoss: true, cue: 'boss', bio: 'Master of overgrown hedges and giant sunburst bonk rings.'},
  {kind: 'iron_captain', name: 'Gnome Admiral', region: 'Act II Boss Gnome', isBoss: true, cue: 'boss', bio: 'Riverfront tactician whose tricorn hat glistens with brass buttons.'},
  {kind: 'ashen_warden', name: 'Emperor Gnominous', region: 'Act III Boss Gnome', isBoss: true, cue: 'boss', bio: 'Royal keeper of the northern keep and gleaming Sunlit Crown.'},
  {kind: 'shadowed_monolith', name: 'Grand Gnome Colossus', region: 'Roaming Titan Gnome', isBoss: true, cue: 'boss', bio: 'Towering painted statue — hit 5 times to shatter its sigils!' },
];

/** Crafting material definitions used by the Blacksmith Forge. */
export const MATERIAL_META: Record<string, {name: string; color: string}> = {
  wood: {name: 'Timber', color: '#d4a373'},
  sap: {name: 'Amber Sap', color: '#fbbf24'},
  gel: {name: 'Ceramic Glaze', color: '#86efac'},
  ember: {name: 'Sunflower Spark', color: '#fb923c'},
  iron: {name: 'Brass Button', color: '#cbd5e1'},
  rune: {name: 'Garden Rune', color: '#93c5fd'},
};

/** Gnome material drop probabilities & types. */
export const ENEMY_DROPS: Record<
  EnemyKind,
  {id: string; name: string; color: string; chance: number; count?: number}
> = {
  slime: {id: 'gel', name: 'Ceramic Glaze', color: '#86efac', chance: 0.58},
  sprite: {id: 'ember', name: 'Sunflower Spark', color: '#fb923c', chance: 0.55},
  brigand: {id: 'iron', name: 'Brass Button', color: '#cbd5e1', chance: 0.6},
  archer: {id: 'iron', name: 'Brass Button', color: '#cbd5e1', chance: 0.55},
  sentinel: {id: 'rune', name: 'Garden Rune', color: '#93c5fd', chance: 0.75},
  healer: {id: 'sap', name: 'Amber Sap', color: '#4ade80', chance: 0.72},
  bomber: {id: 'ember', name: 'Sunflower Spark', color: '#fb923c', chance: 0.68},
  shieldbearer: {id: 'iron', name: 'Brass Button', color: '#93c5fd', chance: 0.78},
  elder_bramble: {id: 'gel', name: 'Ceramic Glaze', color: '#86efac', chance: 1.0, count: 2},
  iron_captain: {id: 'iron', name: 'Brass Button', color: '#cbd5e1', chance: 1.0, count: 2},
  ashen_warden: {id: 'rune', name: 'Garden Rune', color: '#93c5fd', chance: 1.0, count: 2},
  shadowed_monolith: {id: 'rune', name: 'Garden Rune', color: '#c084fc', chance: 1.0, count: 3},
};

/** Biome lighting & atmospheric palettes per Act. */
export interface ActBiomeTheme {
  fogColor: string;
  fogNearBase: number;
  fogFarBase: number;
  bgColor: string;
  sunColor: string;
  sunIntensityScale: number;
  hemiSkyColor: string;
  hemiGroundColor: string;
  hemiIntensityScale: number;
  bloomIntensity: number;
  particleColors: readonly string[];
  particleGravity: number;
  particleVy: number;
}

export const BIOME_THEMES: Record<number, ActBiomeTheme> = {
  1: {
    fogColor: '#484d5e',
    fogNearBase: 120,
    fogFarBase: 640,
    bgColor: '#2a2626',
    sunColor: '#ffd29a',
    sunIntensityScale: 1.08,
    hemiSkyColor: '#8fa9dc',
    hemiGroundColor: '#3a3148',
    hemiIntensityScale: 0.78,
    bloomIntensity: 0.58,
    particleColors: ['#c2410c', '#dc2626', '#d97706', '#eab308'],
    particleGravity: 0.45,
    particleVy: -0.45,
  },
  2: {
    fogColor: '#3c3b46',
    fogNearBase: 112,
    fogFarBase: 610,
    bgColor: '#242228',
    sunColor: '#ffd29a',
    sunIntensityScale: 0.98,
    hemiSkyColor: '#8fa9dc',
    hemiGroundColor: '#3a3148',
    hemiIntensityScale: 0.74,
    bloomIntensity: 0.6,
    particleColors: ['#f97316', '#fdba74', '#d6d3d1'],
    particleGravity: -0.18,
    particleVy: 0.25,
  },
  3: {
    fogColor: '#a8b7cf',
    fogNearBase: 108,
    fogFarBase: 590,
    bgColor: '#1f2634',
    sunColor: '#ffd29a',
    sunIntensityScale: 0.86,
    hemiSkyColor: '#8fa9dc',
    hemiGroundColor: '#3a3148',
    hemiIntensityScale: 0.66,
    bloomIntensity: 0.68,
    particleColors: ['#cbd5e1', '#94a3b8', '#fb923c'],
    particleGravity: 0.28,
    particleVy: -0.35,
  },
};

/** Gear forging progression tiers (Weapon & Armor). */
export const GEAR_TIERS: readonly GearTierInfo[] = [
  {
    tier: 0,
    name: 'Iron',
    cost: 0,
    ironCost: 0,
    emberCost: 0,
    runeCost: 0,
    atkBonus: 0,
    hpBonus: 0,
    defBonus: 0,
    bladeColor: '#cbd5e1',
    trailColor: '#e2e8f0',
    emissiveColor: '#475569',
    coatTrim: '#7c2d12',
    runeCount: 0,
  },
  {
    tier: 1,
    name: 'Amber',
    cost: 55,
    ironCost: 2,
    emberCost: 1,
    runeCost: 0,
    atkBonus: 9,
    hpBonus: 30,
    defBonus: 3,
    bladeColor: '#fcd34d',
    trailColor: '#f59e0b',
    emissiveColor: '#d97706',
    coatTrim: '#f59e0b',
    runeCount: 2,
  },
  {
    tier: 2,
    name: 'Runic',
    cost: 130,
    ironCost: 4,
    emberCost: 2,
    runeCost: 1,
    atkBonus: 20,
    hpBonus: 70,
    defBonus: 7,
    bladeColor: '#7dd3fc',
    trailColor: '#38bdf8',
    emissiveColor: '#0284c7',
    coatTrim: '#38bdf8',
    runeCount: 3,
  },
  {
    tier: 3,
    name: 'Astral',
    cost: 240,
    ironCost: 6,
    emberCost: 3,
    runeCost: 2,
    atkBonus: 36,
    hpBonus: 120,
    defBonus: 12,
    bladeColor: '#f5d0fe',
    trailColor: '#e879f9',
    emissiveColor: '#c026d3',
    coatTrim: '#e879f9',
    runeCount: 4,
  },
];

/** Maximum upgradable rank for each kitty companion's powers. */
export const MAX_KITTY_LEVEL = 5;

/** Upgradable power ranks (Lv 1–5) for Sonshine and The Universe. */
export const KITTY_POWER_DEFS: Record<KittyId, {
  id: KittyId;
  name: string;
  title: string;
  color: string;
  accent: string;
  ranks: readonly KittyPowerRankDef[];
}> = {
  sonshine: {
    id: 'sonshine',
    name: 'Sonshine',
    title: 'Solar Pumpkin Tabby',
    color: '#fb923c',
    accent: '#f59e0b',
    ranks: [
      {
        level: 1,
        title: 'Warm Purr',
        goldCost: 0,
        rpCost: 0,
        cooldownSec: 12.5,
        focusGain: 8,
        hpGain: 4,
        rpGain: 0,
        tideSec: 0,
        aoeDmgMult: 0,
        aoeRadius: 0,
        spawnsOrb: false,
        staggers: false,
        description: 'Purrs every 12.5s for +8 Focus & +4 HP.',
      },
      {
        level: 2,
        title: 'Ember Purr',
        goldCost: 55,
        rpCost: 12,
        cooldownSec: 10.5,
        focusGain: 13,
        hpGain: 9,
        rpGain: 0,
        tideSec: 0,
        aoeDmgMult: 0,
        aoeRadius: 4.8,
        spawnsOrb: false,
        staggers: false,
        description: 'Every 10.5s: +13 Focus, +9 HP & scorches nearby foes with Burn.',
      },
      {
        level: 3,
        title: 'Hearth Pounce',
        goldCost: 110,
        rpCost: 24,
        cooldownSec: 9.0,
        focusGain: 18,
        hpGain: 15,
        rpGain: 0,
        tideSec: 0,
        aoeDmgMult: 0.55,
        aoeRadius: 5.5,
        spawnsOrb: false,
        staggers: false,
        description: 'Every 9s: +18 Focus, +15 HP & Ember Pounce burns nearby foes.',
      },
      {
        level: 4,
        title: 'Harvest Flare',
        goldCost: 185,
        rpCost: 40,
        cooldownSec: 7.5,
        focusGain: 24,
        hpGain: 22,
        rpGain: 0,
        tideSec: 0,
        aoeDmgMult: 0.9,
        aoeRadius: 6.4,
        spawnsOrb: false,
        staggers: false,
        description: 'Every 7.5s: +24 Focus, +22 HP & blazing Flare hits and burns foes.',
      },
      {
        level: 5,
        title: 'Solar Familiar',
        goldCost: 280,
        rpCost: 60,
        cooldownSec: 6.0,
        focusGain: 32,
        hpGain: 32,
        rpGain: 0,
        tideSec: 0,
        aoeDmgMult: 1.35,
        aoeRadius: 7.5,
        spawnsOrb: false,
        staggers: true,
        description: 'Every 6s: +32 Focus, +32 HP & radiant Sunburst burns and staggers foes.',
      },
    ],
  },
  universe: {
    id: 'universe',
    name: 'The Universe',
    title: 'Cosmic Starlight Cat',
    color: '#a78bfa',
    accent: '#38bdf8',
    ranks: [
      {
        level: 1,
        title: 'Starlight Meow',
        goldCost: 0,
        rpCost: 0,
        cooldownSec: 13.5,
        focusGain: 0,
        hpGain: 0,
        rpGain: 2,
        tideSec: 0,
        aoeDmgMult: 0,
        aoeRadius: 0,
        spawnsOrb: false,
        staggers: false,
        description: 'Meows every 13.5s for +2 Research Points.',
      },
      {
        level: 2,
        title: 'Frost Apple',
        goldCost: 55,
        rpCost: 12,
        cooldownSec: 11.5,
        focusGain: 0,
        hpGain: 0,
        rpGain: 4,
        tideSec: 4,
        aoeDmgMult: 0,
        aoeRadius: 5.0,
        spawnsOrb: false,
        staggers: false,
        description: 'Every 11.5s: +4 RP, 4s Tide Blade Chill & chills nearby foes.',
      },
      {
        level: 3,
        title: 'Orb Weaver',
        goldCost: 110,
        rpCost: 24,
        cooldownSec: 9.5,
        focusGain: 6,
        hpGain: 0,
        rpGain: 6,
        tideSec: 6,
        aoeDmgMult: 0.45,
        aoeRadius: 5.6,
        spawnsOrb: true,
        staggers: false,
        description: 'Every 9.5s: +6 RP, 6s Tide Blade & conjures a bonus Gene Orb.',
      },
      {
        level: 4,
        title: 'Nebula Pulse',
        goldCost: 185,
        rpCost: 40,
        cooldownSec: 8.0,
        focusGain: 10,
        hpGain: 0,
        rpGain: 9,
        tideSec: 8,
        aoeDmgMult: 0.85,
        aoeRadius: 6.5,
        spawnsOrb: true,
        staggers: false,
        description: 'Every 8s: +9 RP, 8s Tide Blade, Gene Orb & cosmic Chill burst.',
      },
      {
        level: 5,
        title: 'Astral Familiar',
        goldCost: 280,
        rpCost: 60,
        cooldownSec: 6.5,
        focusGain: 14,
        hpGain: 0,
        rpGain: 12,
        tideSec: 11,
        aoeDmgMult: 1.3,
        aoeRadius: 7.8,
        spawnsOrb: true,
        staggers: true,
        description: 'Every 6.5s: +12 RP, 11s Tide Blade, Gene Orb & Starfall staggers foes.',
      },
    ],
  },
};

export function getKittyRankDef(id: KittyId, level: number): KittyPowerRankDef {
  const ranks = KITTY_POWER_DEFS[id].ranks;
  const idx = Number.isFinite(level)
    ? Math.min(ranks.length - 1, Math.max(0, Math.floor(level) - 1))
    : 0;
  return ranks[idx];
}

/** Highest valid index in `GEAR_TIERS`. */
export const MAX_GEAR_TIER = GEAR_TIERS.length - 1;

/** Bounds-safe gear tier lookup so stale/corrupt saves can never throw. */
export function getGearTier(tier: number): GearTierInfo {
  const idx = Number.isFinite(tier)
    ? Math.min(MAX_GEAR_TIER, Math.max(0, Math.floor(tier)))
    : 0;
  return GEAR_TIERS[idx];
}

/** Act metadata for region names, bounty goals, and side objectives. */
export const ACT_META: Record<
  number,
  {
    name: string;
    region: string;
    bossName: string;
    requiredKills: number;
    bountyBonus: number;
    sideObjective: string;
  }
> = {
  1: {
    name: 'Act I: Amberwood & Hollow',
    region: 'Amberwood & Pumpkin Hollow',
    bossName: 'Gnome Arch-Gardener',
    requiredKills: 11,
    bountyBonus: 450,
    sideObjective: 'Stoke 2 Hearths',
  },
  2: {
    name: 'Act II: Mill & Riverbank',
    region: 'Old Mill & Sunken Riverbank',
    bossName: 'Gnome Admiral',
    requiredKills: 12,
    bountyBonus: 650,
    sideObjective: 'Open 3 Chests',
  },
  3: {
    name: 'Act III: Highland Bastion',
    region: 'Northern Keep & Bastion',
    bossName: 'Emperor Gnominous',
    requiredKills: 11,
    bountyBonus: 1200,
    sideObjective: 'Open 3 Supply Crates',
  },
};

/** Game configuration schema. */
export const CONFIG = {
  title: {value: 'Help! My Village!', type: 'string', label: 'Game Title', group: 'Game'},
  baseCanvasWidth: {value: 1280, type: 'number', label: 'Base Canvas Width', group: 'Game'},
  baseCanvasHeight: {value: 720, type: 'number', label: 'Base Canvas Height', group: 'Game'},

  fov: {value: 35, type: 'number', label: 'Field of View', group: 'Camera', min: 28, max: 65, step: 1},
  cameraX: {value: -0.1, type: 'number', label: 'Camera X', group: 'Camera'},
  cameraY: {value: 5.9, type: 'number', label: 'Camera Y', group: 'Camera'},
  cameraZ: {value: 10.6, type: 'number', label: 'Camera Z', group: 'Camera'},

  backgroundColor: {value: '#2b241d', type: 'color', label: 'Background Color', group: 'Visuals'},
  primaryColor: {value: '#f2bd5c', type: 'color', label: 'Primary Color', group: 'Visuals'},
  fontFamily: {value: "'Cinzel', Georgia, serif", type: 'string', label: 'Font Family', group: 'Visuals'},
  ambientColor: {value: '#ffe9c6', type: 'color', label: 'Ambient Light Color', group: 'Visuals'},
  ambientIntensity: {value: 1.5, type: 'number', label: 'Ambient Intensity', group: 'Visuals', min: 0.5, max: 4, step: 0.1},
  sunColor: {value: '#ffd9a0', type: 'color', label: 'Sun Color', group: 'Visuals'},
  sunIntensity: {value: 4.1, type: 'number', label: 'Sun Intensity', group: 'Visuals', min: 1, max: 8, step: 0.1},
  hemiSkyColor: {value: '#7a96cc', type: 'color', label: 'Hemisphere Sky Color', group: 'Visuals'},
  hemiGroundColor: {value: '#2f334a', type: 'color', label: 'Hemisphere Ground Color', group: 'Visuals'},
  hemiIntensity: {value: 1.05, type: 'number', label: 'Hemisphere Intensity', group: 'Visuals', min: 0.2, max: 3, step: 0.05},

  gravity: {value: -18, type: 'number', label: 'Gravity', group: 'Physics', min: -35, max: -5, step: 1},

  playerSpeed: {value: 6.4, type: 'number', label: 'Hero Move Speed', group: 'Rules', min: 4, max: 11, step: 0.2},
  playerMaxHp: {value: 120, type: 'number', label: 'Base Max Health', group: 'Rules', min: 60, max: 260, step: 10},
  playerBaseAtk: {value: 20, type: 'number', label: 'Base Attack Power', group: 'Rules', min: 10, max: 50, step: 2},
  focusMax: {value: 100, type: 'number', label: 'Max Focus Energy', group: 'Rules', min: 50, max: 150, step: 10},
  cleaveCost: {value: 40, type: 'number', label: 'Sunburst Wave Cost', group: 'Rules', min: 20, max: 70, step: 5},
  dashCooldown: {value: 0.9, type: 'number', label: 'Dash Cooldown (s)', group: 'Rules', min: 0.3, max: 2.0, step: 0.1},
  startingTonics: {value: 3, type: 'number', label: 'Starting Tonics', group: 'Rules', min: 1, max: 6, step: 1},

  touchDeadZone: {value: 0.14, type: 'number', label: 'Touch Dead Zone', group: 'CONTROLS'},
  touchSteerExpo: {value: 1.5, type: 'number', label: 'Touch Response Expo', group: 'CONTROLS'},
  stickRadiusPx: {value: 56, type: 'number', label: 'Stick Radius PX', group: 'CONTROLS'},
  steerRate: {value: 12, type: 'number', label: 'Turn Smooth Rate', group: 'CONTROLS'},
  steerReturnRate: {value: 18, type: 'number', label: 'Return Smooth Rate', group: 'CONTROLS'},

  targetFPS: {value: 60, type: 'number', label: 'Target FPS', group: 'System'},
  stepMs: {value: 1000 / 60, type: 'number', label: 'Step MS', group: 'System'},
  maxSubSteps: {value: 5, type: 'number', label: 'Max Sub Steps', group: 'System'},

  defaultMusicVolume: {value: 0.26, type: 'number', label: 'Default Music Volume', group: 'Audio', min: 0, max: 1, step: 0.05},
  defaultSfxVolume: {value: 0.6, type: 'number', label: 'Default SFX Volume', group: 'Audio', min: 0, max: 1, step: 0.05},
  backgroundMusicUrl: {
    value: 'https://storage.googleapis.com/assets-gen-playground/musiclibrary/heroes_journey.mp3',
    type: 'string',
    label: 'Background Music URL',
    group: 'Audio',
  },
};

const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

export type ConfigKey = keyof typeof CONFIG;

export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

export const PRESETS = {};

export const AVAILABLE_MUSIC_TRACKS: readonly MusicTrack[] = [
  {
    name: 'heroes_journey',
    url: 'https://storage.googleapis.com/assets-gen-playground/musiclibrary/heroes_journey.mp3',
    description:
      'Uplifting orchestral adventure with horns, flute and harp. Use this for fantasy, RPG or exploration games.',
  },
  {
    name: 'tavern_tales',
    url: 'https://storage.googleapis.com/assets-gen-playground/musiclibrary/tavern_tales.mp3',
    description:
      'Lively medieval folk dance with lute and hurdy-gurdy. Use this for medieval, tavern or kingdom games.',
  },
  {
    name: 'titan_clash',
    url: 'https://storage.googleapis.com/assets-gen-playground/musiclibrary/titan_clash.mp3',
    description:
      'Epic, relentless orchestral battle music with war drums and brass. Use this for boss fights or intense final levels.',
  },
];
