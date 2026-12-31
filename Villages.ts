/**
 * Open-world Villages across the expanded 1500×1500 Briarhearth Realm.
 * Five distinct outer frontier villages lie claimed by ambitious garden gnomes —
 * saving each village liberates its hearth, raises an emerald celebration beacon,
 * grants major Timber, Gold, Research Points, Skill Points & Morale, and unlocks
 * its rescue quest completion in the Quest Log!
 */

export interface VillageDef {
  readonly id: string;
  readonly questId: string;
  readonly name: string;
  readonly biome: 'timber' | 'river' | 'harvest' | 'highland' | 'astral';
  readonly region: string;
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  readonly roofColor: string;
  readonly bannerColor: string;
  readonly glowColor: string;
  readonly waystoneId: string;
  readonly waystoneColor: string;
  readonly elevation: number;
  readonly rewardGold: number;
  readonly rewardTimber: number;
  readonly rewardRp: number;
  readonly enemyCount: number;
}

export const OUTER_VILLAGES: readonly VillageDef[] = [
  {
    id: 'vil-oakhaven',
    questId: 'q_save_oakhaven',
    name: 'Oakhaven Hamlet',
    biome: 'timber',
    region: 'West · Oakhaven Bluff',
    x: -320,
    z: -30,
    radius: 26,
    roofColor: '#5c311f',
    bannerColor: '#ea580c',
    glowColor: '#fb923c',
    waystoneId: 'ws-oakhaven',
    waystoneColor: '#fb923c',
    elevation: 4.2,
    rewardGold: 165,
    rewardTimber: 10,
    rewardRp: 26,
    enemyCount: 5,
  },
  {
    id: 'vil-millbrook',
    questId: 'q_save_millbrook',
    name: 'Millbrook Crossing',
    biome: 'river',
    region: 'East · Millbrook Valley',
    x: 330,
    z: 28,
    radius: 26,
    roofColor: '#2c444f',
    bannerColor: '#0ea5e9',
    glowColor: '#38bdf8',
    waystoneId: 'ws-millbrook',
    waystoneColor: '#38bdf8',
    elevation: 0.65,
    rewardGold: 185,
    rewardTimber: 10,
    rewardRp: 30,
    enemyCount: 5,
  },
  {
    id: 'vil-amberfield',
    questId: 'q_save_amberfield',
    name: 'Amberfield Farmstead',
    biome: 'harvest',
    region: 'South · Golden Plains',
    x: -24,
    z: 340,
    radius: 28,
    roofColor: '#7c2d12',
    bannerColor: '#eab308',
    glowColor: '#facc15',
    waystoneId: 'ws-amberfield',
    waystoneColor: '#facc15',
    elevation: 1.8,
    rewardGold: 175,
    rewardTimber: 12,
    rewardRp: 28,
    enemyCount: 5,
  },
  {
    id: 'vil-frostspire',
    questId: 'q_save_frostspire',
    name: 'Frostspire Hold',
    biome: 'highland',
    region: 'North · Highland Plateau',
    x: 18,
    z: -360,
    radius: 28,
    roofColor: '#334155',
    bannerColor: '#818cf8',
    glowColor: '#a5b4fc',
    waystoneId: 'ws-frostspire',
    waystoneColor: '#818cf8',
    elevation: 11.2,
    rewardGold: 225,
    rewardTimber: 14,
    rewardRp: 36,
    enemyCount: 6,
  },
  {
    id: 'vil-starfall',
    questId: 'q_save_starfall',
    name: 'Starfall Crossing',
    biome: 'astral',
    region: 'Northeast · Starfall Ridge',
    x: 420,
    z: -360,
    radius: 28,
    roofColor: '#3b2452',
    bannerColor: '#e879f9',
    glowColor: '#c084fc',
    waystoneId: 'ws-starfall',
    waystoneColor: '#e879f9',
    elevation: 9.8,
    rewardGold: 270,
    rewardTimber: 16,
    rewardRp: 45,
    enemyCount: 6,
  },
];

export const VILLAGE_BY_ID: Readonly<Record<string, VillageDef>> = Object.fromEntries(
  OUTER_VILLAGES.map((v) => [v.id, v]),
);
