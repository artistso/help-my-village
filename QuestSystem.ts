/**
 * Seamless Open-World Quest System for Help! My Village!
 *
 * Replaces linear Act/Level gating with a full MMORPG-style Quest Log:
 * players can roam the entire 340×340 valley from minute one, track any
 * quest, see golden quest markers on the minimap, follow the 3D compass
 * chevron directly to the objective, and claim instant XP, gold, RP,
 * and skill-point rewards on completion.
 */

export type QuestCategory = 'main' | 'boss' | 'side' | 'explore';

export interface QuestDef {
  readonly id: string;
  readonly title: string;
  readonly region: string;
  readonly category: QuestCategory;
  readonly summary: string;
  readonly targetCount: number;
  readonly goldReward: number;
  readonly xpReward: number;
  readonly rpReward: number;
  readonly skillPtReward: number;
  readonly scoreReward: number;
  /** World-space hint coordinates for compass & minimap golden marker. */
  readonly markerX: number;
  readonly markerZ: number;
  readonly markerLabel: string;
}

export interface QuestProgressState {
  progress: Record<string, number>;
  completed: string[];
  activeQuestId: string;
}

export const OPEN_WORLD_QUESTS: readonly QuestDef[] = [
  {
    id: 'q_amberwood',
    title: 'Clear Amberwood Orchard',
    region: 'West · Amberwood',
    category: 'main',
    summary: 'Topple 5 plotting garden gnomes prowling west of Briarhearth.',
    targetCount: 5,
    goldReward: 85,
    xpReward: 95,
    rpReward: 14,
    skillPtReward: 1,
    scoreReward: 320,
    markerX: -24,
    markerZ: 1,
    markerLabel: 'Amberwood Orchard',
  },
  {
    id: 'q_mill',
    title: 'Secure Mill & Harbor',
    region: 'East · Old Mill & River',
    category: 'main',
    summary: 'Topple 5 gnome squads marching across the Old Mill, Riverbank & Harbor.',
    targetCount: 5,
    goldReward: 110,
    xpReward: 115,
    rpReward: 18,
    skillPtReward: 1,
    scoreReward: 380,
    markerX: 34,
    markerZ: -1,
    markerLabel: 'Old Mill Causeway',
  },
  {
    id: 'q_south_hollow',
    title: 'Guard Pumpkin Hollow',
    region: 'South · Hollow & Sunhaven',
    category: 'main',
    summary: 'Shoo 4 mischievous gnome troops off the southern harvest farms.',
    targetCount: 4,
    goldReward: 95,
    xpReward: 100,
    rpReward: 16,
    skillPtReward: 1,
    scoreReward: 340,
    markerX: 0,
    markerZ: 56,
    markerLabel: 'Pumpkin Hollow',
  },
  {
    id: 'q_hearths',
    title: 'Rekindle the Cell Network',
    region: 'All Regions',
    category: 'side',
    summary: 'Stoke 3 Glass Cell hearths to surge the valley plasma web.',
    targetCount: 3,
    goldReward: 75,
    xpReward: 70,
    rpReward: 20,
    skillPtReward: 1,
    scoreReward: 280,
    markerX: -4.45,
    markerZ: 2.95,
    markerLabel: 'Glass Cell Hearth',
  },
  {
    id: 'q_waystones',
    title: 'Cartographer of the Vale',
    region: 'All Frontiers',
    category: 'explore',
    summary: 'Attune 5 Waystones across the 340×340 open valley.',
    targetCount: 5,
    goldReward: 140,
    xpReward: 120,
    rpReward: 28,
    skillPtReward: 1,
    scoreReward: 460,
    markerX: -51.5,
    markerZ: 2.8,
    markerLabel: 'Frontier Waystone',
  },
  {
    id: 'q_chests',
    title: 'Treasure of Briarhearth',
    region: 'All Regions',
    category: 'side',
    summary: 'Discover and open 4 gilded relic chests hidden across the wilds.',
    targetCount: 4,
    goldReward: 120,
    xpReward: 95,
    rpReward: 18,
    skillPtReward: 1,
    scoreReward: 360,
    markerX: -55,
    markerZ: -1,
    markerLabel: 'Hidden Chest',
  },
  {
    id: 'q_runes',
    title: 'Secrets of the Runes',
    region: 'Ancient Sanctums',
    category: 'side',
    summary: 'Ignite Runes I, II & III in order to unseal the Hidden Vault.',
    targetCount: 3,
    goldReward: 130,
    xpReward: 110,
    rpReward: 24,
    skillPtReward: 1,
    scoreReward: 420,
    markerX: -2.6,
    markerZ: -4.2,
    markerLabel: 'Ancient Rune I',
  },
  {
    id: 'q_bramble',
    title: 'Outwit Gnome Arch-Gardener',
    region: 'West · Deepwood Circle',
    category: 'boss',
    summary: 'Defeat the Gnome Arch-Gardener claiming the Whispering Timberlands.',
    targetCount: 1,
    goldReward: 160,
    xpReward: 150,
    rpReward: 28,
    skillPtReward: 1,
    scoreReward: 600,
    markerX: -54,
    markerZ: 0,
    markerLabel: 'Gnome Arch-Gardener',
  },
  {
    id: 'q_captain',
    title: 'Topple the Gnome Admiral',
    region: 'East · Sunken Riverbank',
    category: 'boss',
    summary: 'Defeat the Gnome Admiral steering the eastern river invasion.',
    targetCount: 1,
    goldReward: 195,
    xpReward: 180,
    rpReward: 32,
    skillPtReward: 1,
    scoreReward: 750,
    markerX: 54,
    markerZ: 1.5,
    markerLabel: 'Gnome Admiral',
  },
  {
    id: 'q_warden',
    title: 'Unseat Emperor Gnominous',
    region: 'North · Highland Bastion',
    category: 'boss',
    summary: 'Storm the northern citadel and foil Emperor Gnominous’s takeover.',
    targetCount: 1,
    goldReward: 260,
    xpReward: 260,
    rpReward: 45,
    skillPtReward: 2,
    scoreReward: 1200,
    markerX: 0,
    markerZ: -120,
    markerLabel: 'Emperor Gnominous',
  },
  {
    id: 'q_monolith',
    title: 'Grand Gnome Colossus',
    region: 'Outer Valley Roamer',
    category: 'boss',
    summary: 'Shatter the roaming ceramic giant gnome’s glowing sigils!',
    targetCount: 1,
    goldReward: 320,
    xpReward: 320,
    rpReward: 55,
    skillPtReward: 2,
    scoreReward: 1800,
    markerX: -44,
    markerZ: -24,
    markerLabel: 'Grand Gnome Colossus',
  },
  {
    id: 'q_timber',
    title: 'Gather Autumn Timber',
    region: 'All Forests',
    category: 'side',
    summary: 'Chop down 4 autumn trees for Timber & Amber Sap crafting resources.',
    targetCount: 4,
    goldReward: 95,
    xpReward: 85,
    rpReward: 18,
    skillPtReward: 1,
    scoreReward: 300,
    markerX: -19,
    markerZ: -12,
    markerLabel: 'Autumn Forest',
  },
  {
    id: 'q_save_oakhaven',
    title: 'Save Oakhaven Hamlet',
    region: 'West · Oakhaven Woods',
    category: 'main',
    summary: 'Clear the garden gnomes staking flags in Oakhaven Hamlet.',
    targetCount: 5,
    goldReward: 165,
    xpReward: 145,
    rpReward: 26,
    skillPtReward: 1,
    scoreReward: 560,
    markerX: -320,
    markerZ: -30,
    markerLabel: 'Oakhaven Hamlet',
  },
  {
    id: 'q_save_millbrook',
    title: 'Save Millbrook Crossing',
    region: 'East · Millbrook Valley',
    category: 'main',
    summary: 'Outwit the admiral & acorn-slinger gnomes occupying Millbrook Crossing.',
    targetCount: 5,
    goldReward: 185,
    xpReward: 160,
    rpReward: 30,
    skillPtReward: 1,
    scoreReward: 620,
    markerX: 330,
    markerZ: 28,
    markerLabel: 'Millbrook Crossing',
  },
  {
    id: 'q_save_amberfield',
    title: 'Save Amberfield Farmstead',
    region: 'South · Golden Plains',
    category: 'main',
    summary: 'Drive the trowel-waving gnomes away from the southern windmill village.',
    targetCount: 5,
    goldReward: 175,
    xpReward: 155,
    rpReward: 28,
    skillPtReward: 1,
    scoreReward: 580,
    markerX: -24,
    markerZ: 340,
    markerLabel: 'Amberfield Farmstead',
  },
  {
    id: 'q_save_frostspire',
    title: 'Save Frostspire Hold',
    region: 'North · Highland Peaks',
    category: 'main',
    summary: 'Reclaim Frostspire Hold from Emperor Gnominous’s vanguard gnomes.',
    targetCount: 6,
    goldReward: 225,
    xpReward: 195,
    rpReward: 36,
    skillPtReward: 2,
    scoreReward: 740,
    markerX: 18,
    markerZ: -360,
    markerLabel: 'Frostspire Hold',
  },
  {
    id: 'q_save_starfall',
    title: 'Save Starfall Crossing',
    region: 'Northeast · Starfall Ridge',
    category: 'main',
    summary: 'Sweep the whirligig gnome fleet out of Starfall Crossing.',
    targetCount: 6,
    goldReward: 270,
    xpReward: 230,
    rpReward: 45,
    skillPtReward: 2,
    scoreReward: 920,
    markerX: 420,
    markerZ: -360,
    markerLabel: 'Starfall Crossing',
  },
  {
    id: 'q_cluckshire',
    title: 'Visit Cluckshire Meadow',
    region: 'SW · Chicken Sanctuary',
    category: 'explore',
    summary: 'Discover the chicken sanctuary & behold the Colossus Chicken!',
    targetCount: 1,
    goldReward: 120,
    xpReward: 90,
    rpReward: 22,
    skillPtReward: 1,
    scoreReward: 380,
    markerX: -180,
    markerZ: 140,
    markerLabel: 'Cluckshire Meadow',
  },
];

export const QUEST_BY_ID: Readonly<Record<string, QuestDef>> = Object.fromEntries(
  OPEN_WORLD_QUESTS.map((q) => [q.id, q]),
);

/** Core quests required to trigger the grand Victory celebration (roaming continues!). */
export const CORE_VICTORY_QUEST_IDS: readonly string[] = [
  'q_bramble',
  'q_captain',
  'q_warden',
];

export function createInitialQuestState(): QuestProgressState {
  return {
    progress: {
      q_waystones: 1, // Briarhearth Square Waystone starts attuned
    },
    completed: [],
    activeQuestId: 'q_amberwood',
  };
}

export function sanitizeQuestState(
  rawProgress?: Record<string, unknown>,
  rawCompleted?: unknown,
  rawActiveId?: unknown,
): QuestProgressState {
  const base = createInitialQuestState();
  const progress: Record<string, number> = {...base.progress};
  if (rawProgress && typeof rawProgress === 'object') {
    for (const q of OPEN_WORLD_QUESTS) {
      const val = Number(rawProgress[q.id]);
      if (Number.isFinite(val)) {
        progress[q.id] = Math.min(q.targetCount, Math.max(0, Math.floor(val)));
      }
    }
  }
  const completed = Array.isArray(rawCompleted)
    ? [
        ...new Set(
          rawCompleted.filter(
            (id): id is string => typeof id === 'string' && id in QUEST_BY_ID,
          ),
        ),
      ]
    : [];
  for (const id of completed) {
    const def = QUEST_BY_ID[id];
    if (def) progress[id] = def.targetCount;
  }
  const activeQuestId =
    typeof rawActiveId === 'string' &&
    rawActiveId in QUEST_BY_ID &&
    !completed.includes(rawActiveId)
      ? rawActiveId
      : pickNextActiveQuest(completed);
  return {progress, completed, activeQuestId};
}

export function pickNextActiveQuest(completed: readonly string[]): string {
  const priority = [
    'q_amberwood',
    'q_timber',
    'q_bramble',
    'q_mill',
    'q_captain',
    'q_south_hollow',
    'q_warden',
    'q_save_oakhaven',
    'q_save_millbrook',
    'q_save_amberfield',
    'q_save_frostspire',
    'q_save_starfall',
    'q_monolith',
    'q_hearths',
    'q_chests',
    'q_runes',
    'q_waystones',
  ];
  for (const id of priority) {
    if (!completed.includes(id)) return id;
  }
  return 'q_warden';
}
