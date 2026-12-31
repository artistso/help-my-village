export type SeasonId = 'autumn' | 'spring' | 'winter' | 'twilight_rose';

export interface SeasonDef {
  readonly id: SeasonId;
  readonly label: string;
  readonly short: string;
  readonly accent: string;
  /** Subtle multiplicative terrain tint applied dynamically in RealTerrainMesh. */
  readonly terrainTint: string;
  /** Subtle atmospheric fog blend tint. */
  readonly fogTint: string;
  readonly fogBlend: number;
  /** Drifting leaf / petal / snow / starlight particle palette. */
  readonly leafColors: readonly [string, string, string, string];
  readonly leafSpeedMult: number;
  readonly ambientCssFilter: string;
}

export const SEASON_ORDER: readonly SeasonId[] = [
  'autumn',
  'spring',
  'winter',
  'twilight_rose',
];

export const SEASON_DEFS: Readonly<Record<SeasonId, SeasonDef>> = {
  autumn: {
    id: 'autumn',
    label: 'Crisp Autumn',
    short: 'Autumn',
    accent: '#fb923c',
    terrainTint: '#ffffff',
    fogTint: '#d6a46f',
    fogBlend: 0.0,
    leafColors: ['#d95328', '#e58e26', '#b83227', '#f5bd5c'],
    leafSpeedMult: 1.0,
    ambientCssFilter: '',
  },
  spring: {
    id: 'spring',
    label: 'Bloom Spring',
    short: 'Spring',
    accent: '#f472b6',
    terrainTint: '#d6f5c9',
    fogTint: '#cfe8d8',
    fogBlend: 0.28,
    leafColors: ['#f9a8d4', '#fbcfe8', '#fde047', '#86efac'],
    leafSpeedMult: 0.85,
    ambientCssFilter: 'saturate(1.08)',
  },
  winter: {
    id: 'winter',
    label: 'Frost Winter',
    short: 'Winter',
    accent: '#7dd3fc',
    terrainTint: '#d4e9ff',
    fogTint: '#b8d4ed',
    fogBlend: 0.36,
    leafColors: ['#f8fafc', '#e0f2fe', '#bae6fd', '#cbd5e1'],
    leafSpeedMult: 0.72,
    ambientCssFilter: 'brightness(1.04) saturate(0.84)',
  },
  twilight_rose: {
    id: 'twilight_rose',
    label: 'Twilight Rose',
    short: 'Rose',
    accent: '#e879f9',
    terrainTint: '#ecd0ea',
    fogTint: '#a3689c',
    fogBlend: 0.32,
    leafColors: ['#f7cac9', '#e879f9', '#fde047', '#c4b5fd'],
    leafSpeedMult: 0.9,
    ambientCssFilter: 'hue-rotate(-8deg) saturate(1.1)',
  },
};

/** Shared mutable seasonal realm state read inside R3F loops with zero re-renders. */
export const seasonState = {
  current: 'autumn' as SeasonId,
  version: 0,
};

export function setRealmSeason(season: SeasonId): void {
  if (season in SEASON_DEFS && seasonState.current !== season) {
    seasonState.current = season;
    seasonState.version += 1;
  }
}
