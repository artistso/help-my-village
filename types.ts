// tslint:disable
/* eslint-disable */
/** 3D Vector. */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** 3D Position as a tuple. */
export type Position3D = [number, number, number];

/** Represents an object in the 3D scene. */
export interface Entity3D {
  id: string | number;
  type?: string;
  position: Vec3 | Position3D;
  rotation?: Vec3 | Position3D;
  scale?: Vec3 | Position3D;
  velocity?: Vec3;
  active?: boolean;
  [key: string]: any;
}

/** Represents a particle in a particle system. */
export interface Particle {
  id: string | number;
  position: Vec3 | Position3D;
  velocity?: Vec3 | Position3D;
  life: number;
  maxLife: number;
  color?: string;
  size?: number;
  [key: string]: any;
}

/** Enemy archetype identifiers across Briarhearth Vale acts. */
export type EnemyKind =
  | 'slime'
  | 'sprite'
  | 'brigand'
  | 'archer'
  | 'sentinel'
  | 'healer'
  | 'bomber'
  | 'shieldbearer'
  | 'elder_bramble'
  | 'iron_captain'
  | 'ashen_warden'
  | 'shadowed_monolith';

/** Optional AI combat behavior variant. */
export type EnemyBehavior = 'melee' | 'ranged' | 'charge' | 'split' | 'support' | 'lobber' | 'shield';

/** Optional elite modifier boosting threat and guaranteed material drops. */
export type EliteModifier = 'frenzy' | 'shielded' | 'giant';

/** Specialization talent path selected at the Skill Shrine. */
export type SpecializationId = 'none' | 'sunblade' | 'hearthguard' | 'galewalker';

/** Static definition for a Specialization talent path. */
export interface SpecializationDef {
  id: Exclude<SpecializationId, 'none'>;
  name: string;
  tag: string;
  color: string;
  accent: string;
  description: string;
}

/** Active tactical command mode for the companion dog. */
export type CompanionMode = 'follow' | 'fetch' | 'harass' | 'stun';

/** Kitty companion identifiers with upgradable powers. */
export type KittyId = 'sonshine' | 'universe';

/** Single upgrade rank descriptor for a kitty companion's power. */
export interface KittyPowerRankDef {
  level: number;
  title: string;
  goldCost: number;
  rpCost: number;
  cooldownSec: number;
  focusGain: number;
  hpGain: number;
  rpGain: number;
  tideSec: number;
  aoeDmgMult: number;
  aoeRadius: number;
  spawnsOrb: boolean;
  staggers: boolean;
  description: string;
}

/** Procedural event Chronicler (pacing algorithm) identifiers. */
export type ChroniclerId = 'steady_hearth' | 'quiet_lantern' | 'wild_gale';

/** Difficulty preset identifiers influencing event severity & frequency. */
export type DifficultyId =
  | 'peaceful'
  | 'gentle'
  | 'standard'
  | 'challenging'
  | 'harsh'
  | 'relentless';

/** Researchable frontier village tech tree nodes. */
export type TechId = 'herbalism' | 'masonry' | 'windmills' | 'beacon';

/** World event types emitted by the Chronicler algorithm. */
export type WorldEventKind =
  | 'none'
  | 'caravan'
  | 'star_debris'
  | 'cold_snap'
  | 'ashfall'
  | 'raid'
  | 'wanderer';

/** Static definition for a Chronicler pacing persona. */
export interface ChroniclerDef {
  id: ChroniclerId;
  name: string;
  tagline: string;
  eventIntervalMin: number;
  eventIntervalMax: number;
  badEventWeight: number;
  color: string;
}

/** Risk-reward rite choices available when attuning a Waystone. */
export type WaystoneChoice = 'extract' | 'push_deeper' | 'seal_reset';

/** Meta-progression outcome recorded when a run ends (death, victory, or extract). */
export interface RunOutcomeSummary {
  killedBy: EnemyKind | '';
  killedByName: string;
  relicsFound: number;
  researchGained: number;
  villagersRescued: number;
  highestWave: number;
  newLoreUnlocked: string[];
  reason: 'fallen' | 'victory' | 'extracted';
}

/** Static definition for a difficulty preset. */
export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  enemyScale: number;
  eventRateMult: number;
  scoreMult: number;
  color: string;
}

/** Static definition for a research station tech unlock. */
export interface TechDef {
  id: TechId;
  name: string;
  cost: number;
  goldCost: number;
  shortEffect: string;
  description: string;
  color: string;
}

/** Runtime enemy state kept inside mutable refs for zero-GC 60fps simulation. */
export interface EnemyRuntime {
  id: string;
  kind: EnemyKind;
  name: string;
  act: number;
  isBoss: boolean;
  behavior: EnemyBehavior;
  elite?: EliteModifier;
  isSplitChild?: boolean;
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeZ: number;
  rotY: number;
  radius: number;
  hp: number;
  maxHp: number;
  atk: number;
  speed: number;
  xpReward: number;
  goldReward: number;
  scoreReward: number;
  alive: boolean;
  hitFlash: number;
  attackTimer: number;
  telegraphTimer: number;
  telegraphDuration: number;
  telegraphRadius: number;
  telegraphX: number;
  telegraphZ: number;
  telegraphCount: number;
  chargeTimer: number;
  chargeVx: number;
  chargeVz: number;
  stunTimer: number;
  burnTimer: number;
  burnTickTimer: number;
  chillTimer: number;
  knockVx: number;
  knockVz: number;
  phase: number;
  bobSeed: number;
  /** Optional tactical AI fields (alert ripple, heal/lob cooldowns, shield feedback). */
  aiAlerted?: boolean;
  aiAlertTimer?: number;
  supportCd?: number;
  shieldFxTimer?: number;
  strafeSign?: number;
}

/** Gilded loot chest runtime state. */
export interface ChestRuntime {
  id: string;
  act: number;
  x: number;
  y: number;
  z: number;
  rotY: number;
  opened: boolean;
  gold: number;
  xp: number;
  tonics: number;
  score: number;
  lidAngle: number;
}

/** Breakable supply crate scattered across acts. */
export interface BreakableCrateRuntime {
  id: string;
  x: number;
  y: number;
  z: number;
  broken: boolean;
  rotY: number;
}

/** Dormant ancient stone rune forming each act's secret sequence puzzle. */
export interface RuneNodeRuntime {
  id: string;
  act: number;
  order: number; // 1, 2, 3
  label: string;
  x: number;
  y: number;
  z: number;
  lit: boolean;
  color: string;
}

/** Interactive fast-travel waystone spanning the open-world valley. */
export interface WaystoneDef {
  id: string;
  name: string;
  region: string;
  x: number;
  z: number;
  color: string;
}

/** Lightweight radar ping sent sparingly (~10Hz) to the brass parchment minimap. */
export interface MinimapBlip {
  x: number;
  z: number;
  kind:
    | 'enemy'
    | 'elite'
    | 'boss'
    | 'chest'
    | 'vault'
    | 'rune_next'
    | 'rune_lit'
    | 'rune_dim'
    | 'kitty_sun'
    | 'kitty_uni'
    | 'waystone_lit'
    | 'waystone_dim'
    | 'gene_orb'
    | 'quest'
    | 'gate'
    | 'caravan'
    | 'monolith';
}

export interface MinimapSnapshot {
  playerX: number;
  playerZ: number;
  playerRotY: number;
  blips: MinimapBlip[];
}

/** Magnetic crafting material pickup dropped by defeated foes. */
export interface MaterialDropRuntime {
  id: number;
  matId: string;
  name: string;
  color: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  bobSeed: number;
}

/** Plasma-layer collectible Gene Orb restoring Dawnbreaker (Focus) charge. */
export interface GeneOrbRuntime {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  charge: number;
  bobSeed: number;
  isAmbient?: boolean;
}

/** Active floating world-space text/damage popup. */
export interface DamagePopup {
  id: number;
  x: number;
  y: number;
  z: number;
  text: string;
  color: string;
  isCrit: boolean;
  life: number;
  maxLife: number;
}

/** Unique equipable boss & vault relic trinket identifiers. */
export type RelicId =
  | 'bramble_fang'
  | 'twin_sun_seal'
  | 'ashen_phoenix_ember'
  | 'vault_magnet_charm'
  | 'monolith_heart'
  | 'tidecallers_shell'
  | 'wardens_oath'
  | 'chronal_gear'
  | 'emberweave_charm';

/** Static definition for a unique equipable relic trinket. */
export interface RelicDef {
  id: RelicId;
  name: string;
  source: string;
  shortEffect: string;
  description: string;
  color: string;
  accent: string;
}

/** Dynamic village bestiary & progression log stats. */
export interface BestiaryStats {
  killsByKind: Partial<Record<EnemyKind, number>>;
  totalKills: number;
  elitesCleared: number;
  highestTrialWave: number;
  vaultsOpened: number;
}

/** Gear upgrade tier metadata. */
export interface GearTierInfo {
  tier: number;
  name: string;
  cost: number;
  ironCost: number;
  emberCost: number;
  runeCost: number;
  atkBonus: number;
  hpBonus: number;
  defBonus: number;
  bladeColor: string;
  trailColor: string;
  emissiveColor: string;
  coatTrim: string;
  runeCount: number;
}

/** Snapshot of RPG hero stats pushed sparingly to HUD when values change. */
export interface RpgHudSnapshot {
  hp: number;
  maxHp: number;
  focus: number;
  maxFocus: number;
  xp: number;
  xpToNext: number;
  heroLevel: number;
  gold: number;
  tonics: number;
  maxTonics: number;
  weaponTier: number;
  armorTier: number;
  materials: Record<string, number>;
  relics: RelicId[];
  equippedRelics: RelicId[];
  reviveReady: boolean;
  newRelicUnread: boolean;
  bestiary: BestiaryStats;
  specialization: SpecializationId;
  barrierHp: number;
  barrierMaxHp: number;
  tideBladeTimer: number;
  flashCritReady: boolean;
  ashenCores?: number;
  draughtTimer?: number;
  companionMode: CompanionMode;
  skillPoints: number;
  atkBonusPoints: number;
  vitBonusPoints: number;
  focBonusPoints: number;
  clockTalents?: Record<string, number>;
  enemiesRemaining: number;
  enemiesTotal: number;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  regionName: string;
  objectiveText: string;
  sideObjectiveText: string;
  sideObjectiveDone: boolean;
  nearbyInteract:
    | 'none'
    | 'apothecary'
    | 'scholar'
    | 'blacksmith'
    | 'shrine'
    | 'research'
    | 'beacon'
    | 'waystone'
    | 'chest'
    | 'rune'
  | 'gate'
  | 'caravan'
  | 'stable'
  | 'portal'
  | 'exit'
  | 'tea_kettle'
  | 'owl'
  | 'golf_clubhouse'
  | 'fishing_pier'
  | 'orchard_banana'
  | 'orchard_orange'
  | 'orchard_spring'
  | 'cooking_pot'
  | 'rematch_shrine';
  fishingHud?: {
    phase: 'idle' | 'casting' | 'waiting' | 'bite' | 'caught';
    lastCatchName?: string;
    lastCatchRarity?: string;
    lastCatchNote?: string;
    lastCatchColor?: string;
    totalCaught: number;
    caughtById?: Record<string, number>;
    bestWeightById?: Record<string, number>;
    fromBoat?: boolean;
  };
  unlockedHats?: string[];
  equippedHat?: string;
  squadMatchHats?: boolean;
  builtDecor?: string[];
  pantry?: Record<string, number>;
  snacks?: Record<string, number>;
  pinnedSnackId?: string;
  enchants?: string[];
  skyChain?: number;
  bestSkyChain?: number;
  plateauCachesOpened?: number;
  golfBestByHole?: Record<number, number>;
  golfBestTotal?: number;
  horseName?: string;
  horseTrailId?: 'gold' | 'rose' | 'frost' | 'starlight';
  beaconWave?: number;
  slowGlideTimer?: number;
  rematchWins?: Record<string, number>;
  seasonId?: 'autumn' | 'spring' | 'winter' | 'twilight_rose';
  customPin?: {x: number; z: number} | null;
  minimapRotate?: boolean;
  horseTackId?: string;
  grandPrixWonTracks?: string[];
  grandPrixChampion?: boolean;
  rallyCooldown?: number;
  gnomeCurfewActive?: boolean;
  golfHud?: {
    active: boolean;
    holeNum: number;
    holeTotal?: number;
    holeName: string;
    par: number;
    phase: 'idle' | 'aim' | 'charging' | 'flight' | 'sunk' | 'summary';
    clubIdx: number;
    clubLabel: string;
    power: number;
    strokesHole: number;
    totalStrokes: number;
    totalPar: number;
    distanceToPin: number;
    surface: string;
    scoresByHole: number[];
    bestScore: number;
  };
  teaBuffTimer?: number;
  discoveredWaystones?: string[];
  activeWaystoneName?: string;
  ownedHorses?: string[];
  activeHorseId?: string;
  mounted?: boolean;
  horseHud?: {
    speedMph: number;
    maxMph: number;
    surface: 'road' | 'grass' | 'dirt' | 'mud' | 'snow' | 'drag';
    drifting: boolean;
    driftCharge: number; // 0..1
    dangerRatio: number; // 0..1 toward starlight warp speed
    dragTimeSec?: number;
    bestDragSec?: number;
    respawnSec?: number;
    raceActive?: boolean;
    raceTrackId?: 'dirt' | 'mud' | 'snow' | null;
    raceLap?: number;
    raceTotalLaps?: number;
    racePlace?: number;
    raceTotalRacers?: number;
    raceTimeSec?: number;
    bestRaceSec?: number;
    wrongWay?: boolean;
  };
  glideCooldown?: number;
  glideCooldownMax?: number;
  gliding?: boolean;
  inInterior?: string;
  tapePlaying?: boolean;
  gatesOpenCount?: number;
  gatesTotalCount?: number;
  caravanGiftReady?: boolean;
  questProgress?: Record<string, number>;
  questCompleted?: string[];
  activeQuestId?: string;
  activeQuestTitle?: string;
  activeQuestCountText?: string;
  activeQuestRegion?: string;
  rallyHp?: number;
  rallyTimer?: number;
  rallyMaxWindow?: number;
  rallyColor?: string;
  rallyRecovered?: number;
  waveNextBeat?: string;
  waveDangerTier?: number;
  enemyDensityMult?: number;
  chroniclerEntries?: number;
  unlockedLore?: string[];
  lastRunSummary?: RunOutcomeSummary | null;
  activeReload?: {
    active: boolean;
    progress: number;
    sweetStart: number;
    sweetEnd: number;
    result: 'perfect' | 'good' | 'jam' | 'miss' | null;
  };
  downed?: {
    active: boolean;
    timer: number;
    maxTimer: number;
    canReviveWithTonic: boolean;
  };
  emberFury?: {
    meter: number;
    max: number;
    active: boolean;
    ready: boolean;
  };
  bladeState?: 'held' | 'flying' | 'embedded' | 'returning';
  blaster?: {
    unlockedMask: number;
    equippedWpn: number;
    energy: number;
    maxEnergy: number;
    chargeLevel: 0 | 1 | 2;
    chargeRatio: number;
    shieldActive: boolean;
  };
  kittyLevels?: Record<KittyId, number>;
  parryWindow?: 'none' | 'parry' | 'unblockable';
  aimActive: boolean;
  aimLabel: string;
  aimColor: string;
  aimCharge?: number; // 0..1 Focus empowerment ratio while aiming
  musicMood?: 'tavern' | 'explore' | 'battle';
  cameraZoom: number;
  comboCount: number;
  dashReady: number; // 0..1
  slashCooldownRatio?: number;
  cleaveReady: boolean;
  actBossSpawned: boolean;
  lowHpPulse: boolean;
  trialMode: boolean;
  trialWave: number;
  dayCycleLabel?: string;
  dayCycleFactor?: number; // 0 = golden afternoon, 0.5 = sunset amber, 1 = twilight blue
  runesLit?: number;
  runesTotal?: number;
  vaultUnlocked?: boolean;
  chronicler?: ChroniclerId;
  difficulty?: DifficultyId;
  commitmentMode?: boolean;
  morale?: number; // 0..100 village colonist mood meter
  alliesDrafted?: boolean;
  rescuedCount?: number;
  researchPoints?: number;
  unlockedTechs?: TechId[];
  draftPendingCount?: number;
  draftNextMilestone?: number;
  draftActiveSynergies?: number;
  activeWeather?: 'clear' | 'cold_snap' | 'ashfall';
  fluidWeather?: {
    type:
      | 'clear'
      | 'breeze'
      | 'mist'
      | 'rain'
      | 'snow'
      | 'thunderstorm'
      | 'hurricane'
      | 'tornado';
    label: string;
    windSpeed: number;
    windDeg: number;
    tempC: number;
    pressureHpa: number;
    inHurricaneEye: boolean;
  };
  activeEventLabel?: string;
  beaconActive?: boolean;
  beaconProgress?: number; // 0..15 startup sequence stages
  minimap?: MinimapSnapshot;
}

/** Shared camera pan/zoom state ref driven by touch pinch/pan & mouse wheel/drag. */
export interface CameraControlState {
  zoom: number;
  targetZoom: number;
  panX: number;
  panZ: number;
  targetPanX: number;
  targetPanZ: number;
}

/** Active merchant/forge/shrine/research/waystone/codex panel modal type. */
export type ShopMode =
  | 'none'
  | 'apothecary'
  | 'scholar'
  | 'blacksmith'
  | 'shrine'
  | 'research'
  | 'waystone'
  | 'codex'
  | 'draft'
  | 'stable'
  | 'talents';

/** Playback mode for the 3D World Director Timeline. */
export type DirectorPlaybackMode = 'loop' | 'ping-pong' | 'once' | 'reverse';
export type DirectorPlaybackSpeed = 0.25 | 0.5 | 1 | 2 | 4;
export type DirectorWeatherOverride = 'auto' | 'clear' | 'cold_snap' | 'ashfall';
export type DirectorMarkerKind = 'dawn' | 'golden' | 'sunset' | 'night' | 'beat' | 'hit' | 'cut';
export type DirectorEasingKind = 'linear' | 'smooth' | 'easeIn' | 'easeOut';
export type DirectorViewMode = 'timeline' | 'sheet';
export type DirectorTrackHeight = 'slim' | 'standard' | 'expanded';
export type DirectorMusicOverride = 'auto' | 'tavern' | 'explore' | 'battle';

export interface DirectorMarker {
  id: string;
  timeOfDay: number; // 0..1 along the 24h cycle
  type: DirectorMarkerKind;
  label: string;
  note?: string;
  weather?: DirectorWeatherOverride;
  panX?: number;
  panZ?: number;
  zoom?: number;
}

export interface DirectorCameraPreset {
  id: string;
  label: string;
  timeOfDay: number;
  panX: number;
  panZ: number;
  zoom: number;
}

export interface DirectorControlState {
  open: boolean;
  theaterMode: boolean;
  detachedPill: boolean;
  playing: boolean;
  playbackMode: DirectorPlaybackMode;
  speed: DirectorPlaybackSpeed;
  direction: 1 | -1;
  timeOfDay: number;
  scrubOverride: number | null;
  loopRange: {inT: number; outT: number};
  cameraTour: boolean;
  cameraEasing: DirectorEasingKind;
  cameraLocked: boolean;
  showRays: boolean;
  showWeatherFx: boolean;
  showColliders: boolean;
  weatherOverride: DirectorWeatherOverride;
  musicMoodOverride: DirectorMusicOverride;
  viewMode: DirectorViewMode;
  trackHeight: DirectorTrackHeight;
  audioScrub: boolean;
  markers: DirectorMarker[];
}
