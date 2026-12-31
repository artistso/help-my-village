/**
 * Analog Clock Talent Tree System for Help! My Village!
 *
 * 12 radial talent nodes arranged directly around a brass clock dial (12..11 o'clock)
 * grouped into three whimsical realms/arcs:
 * - Dawn Blade (12, 1, 2, 3 o'clock): Offense, Speed & Focus flow
 * - Hearth Bastion (4, 5, 6, 7 o'clock): Vitality, Ward & Healing warmth
 * - Astral Craft (8, 9, 10, 11 o'clock): Mounts, Kitties, Energy & Fortune
 *
 * Players spend Skill Points earned from leveling up & quests (up to Rank 3 per hour).
 */

export type ClockHour = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;

export type ClockQuadrant = 'dawn' | 'hearth' | 'astral';

export interface ClockTalentDef {
  readonly hour: ClockHour;
  readonly roman: string;
  readonly name: string;
  readonly quadrant: ClockQuadrant;
  readonly color: string;
  readonly maxRank: number;
  readonly shortStat: string;
  readonly description: string;
}

export const CLOCK_TALENT_DEFS: readonly ClockTalentDef[] = [
  {
    hour: 12,
    roman: 'XII',
    name: 'Noon Sunblade',
    quadrant: 'dawn',
    color: '#fde047',
    maxRank: 3,
    shortStat: '+5 ATK / rank',
    description: 'Sharpens Sunsteel Swing & Boomerang power beneath high-noon light.',
  },
  {
    hour: 1,
    roman: 'I',
    name: 'Breeze Stride',
    quadrant: 'dawn',
    color: '#fbbf24',
    maxRank: 3,
    shortStat: '+5% Move / rank',
    description: 'Lightens every footstep for relaxed, graceful open-world exploration.',
  },
  {
    hour: 2,
    roman: 'II',
    name: 'Spark Strike',
    quadrant: 'dawn',
    color: '#fb923c',
    maxRank: 3,
    shortStat: '+5% Crit / rank',
    description: 'Raises your chance to land sparkling critical bonks on garden gnomes.',
  },
  {
    hour: 3,
    roman: 'III',
    name: 'Horizon Flow',
    quadrant: 'dawn',
    color: '#f59e0b',
    maxRank: 3,
    shortStat: '+14% Focus Regen / rank',
    description: 'Refills Dawnbreaker Focus steadily while wandering between camps.',
  },
  {
    hour: 4,
    roman: 'IV',
    name: 'Redwood Bark',
    quadrant: 'hearth',
    color: '#4ade80',
    maxRank: 3,
    shortStat: '+24 Max HP / rank',
    description: 'Fortifies vitality with the enduring calm of ancient Redwood Hollow.',
  },
  {
    hour: 5,
    roman: 'V',
    name: 'Cobble Ward',
    quadrant: 'hearth',
    color: '#34d399',
    maxRank: 3,
    shortStat: '+2 DEF / rank',
    description: 'Softens incoming bumps from trowels, acorns & boss gnome slams.',
  },
  {
    hour: 6,
    roman: 'VI',
    name: 'Warm Hearth',
    quadrant: 'hearth',
    color: '#F7CAC9',
    maxRank: 3,
    shortStat: '+14% Heal / rank',
    description: 'Boosts recovery from Herbal Tonics, Acorn Tea & berry bushes.',
  },
  {
    hour: 7,
    roman: 'VII',
    name: 'Rally Chime',
    quadrant: 'hearth',
    color: '#f472b6',
    maxRank: 3,
    shortStat: '+12% Rally / rank',
    description: 'Lets follow-up bonks reclaim even more HP during your Rally window.',
  },
  {
    hour: 8,
    roman: 'VIII',
    name: 'Starlight Pool',
    quadrant: 'astral',
    color: '#7dd3fc',
    maxRank: 3,
    shortStat: '+18 Max Focus / rank',
    description: 'Expands your Focus reservoir so Dawnbreaker is ready when needed.',
  },
  {
    hour: 9,
    roman: 'IX',
    name: 'Gale Hoof',
    quadrant: 'astral',
    color: '#38bdf8',
    maxRank: 3,
    shortStat: '+6% Mount / Glide / rank',
    description: 'Adds smooth gallop velocity on racing tracks & longer Hang-Glide distance.',
  },
  {
    hour: 10,
    roman: 'X',
    name: 'Kitty Chorus',
    quadrant: 'astral',
    color: '#c084fc',
    maxRank: 3,
    shortStat: '+12% Kitty & RP / rank',
    description: 'Strengthens Sonshine & The Universe’s aura pulses and research gains.',
  },
  {
    hour: 11,
    roman: 'XI',
    name: 'Gilded Dial',
    quadrant: 'astral',
    color: '#a78bfa',
    maxRank: 3,
    shortStat: '+10% Gold & XP / rank',
    description: 'Every toppled gnome & chest showers extra gleaming gold and XP.',
  },
];

export const CLOCK_TALENT_BY_HOUR: Readonly<Record<ClockHour, ClockTalentDef>> = Object.fromEntries(
  CLOCK_TALENT_DEFS.map((d) => [d.hour, d]),
) as unknown as Record<ClockHour, ClockTalentDef>;

export type ClockTalentRanks = Record<string, number>;

export interface ClockTalentBonuses {
  atkFlat: number;
  maxHpFlat: number;
  defFlat: number;
  maxFocusFlat: number;
  moveSpeedMult: number;
  mountGlideMult: number;
  critBonus: number;
  focusRegenMult: number;
  healMult: number;
  rallyMult: number;
  kittyRpMult: number;
  lootMult: number;
  totalAllocated: number;
}

export function createInitialClockTalents(): ClockTalentRanks {
  const ranks: ClockTalentRanks = {};
  for (const d of CLOCK_TALENT_DEFS) {
    ranks[String(d.hour)] = 0;
  }
  return ranks;
}

export function sanitizeClockTalents(raw: unknown): ClockTalentRanks {
  const out = createInitialClockTalents();
  if (!raw || typeof raw !== 'object') return out;
  const src = raw as Record<string, unknown>;
  for (const d of CLOCK_TALENT_DEFS) {
    const val = Number(src[String(d.hour)]);
    out[String(d.hour)] = Number.isFinite(val)
      ? Math.min(d.maxRank, Math.max(0, Math.floor(val)))
      : 0;
  }
  return out;
}

export function computeClockTalentBonuses(ranks: ClockTalentRanks | undefined): ClockTalentBonuses {
  const get = (h: ClockHour): number => {
    const v = ranks?.[String(h)] ?? 0;
    return Number.isFinite(v) ? Math.min(3, Math.max(0, Math.floor(v))) : 0;
  };
  const r12 = get(12);
  const r1 = get(1);
  const r2 = get(2);
  const r3 = get(3);
  const r4 = get(4);
  const r5 = get(5);
  const r6 = get(6);
  const r7 = get(7);
  const r8 = get(8);
  const r9 = get(9);
  const r10 = get(10);
  const r11 = get(11);
  return {
    atkFlat: r12 * 5,
    moveSpeedMult: 1 + r1 * 0.05,
    critBonus: r2 * 0.05,
    focusRegenMult: 1 + r3 * 0.14,
    maxHpFlat: r4 * 24,
    defFlat: r5 * 2,
    healMult: 1 + r6 * 0.14,
    rallyMult: 1 + r7 * 0.12,
    maxFocusFlat: r8 * 18,
    mountGlideMult: 1 + r9 * 0.06,
    kittyRpMult: 1 + r10 * 0.12,
    lootMult: 1 + r11 * 0.1,
    totalAllocated: r12 + r1 + r2 + r3 + r4 + r5 + r6 + r7 + r8 + r9 + r10 + r11,
  };
}
