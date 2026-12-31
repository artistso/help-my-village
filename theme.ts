export const WOW = {
  gold: '#f5c542',
  goldBright: '#ffe9a3',
  goldDeep: '#8a5a1c',
  ink: '#120d08',
  panel: '#1b140d',
  hp: '#c62828',
  hpBright: '#ff5252',
  focus: '#f7b955',
  xp: '#7c3aed',
  boss: '#b91c1c',
} as const;

export type AbilitySlot = 'slash' | 'dash' | 'cleave' | 'blaster' | 'boomerang' | 'glide' | 'interact';

export interface AbilityDef {
  id: AbilitySlot;
  name: string;
  hotkey: string;
  cost: number;
  cooldown: number;
  color: string;
  description: string;
  flavor: string;
}

/** Gold-trimmed fantasy ability names matching Briarhearth Vale's sun/autumn lore. */
export const ABILITIES: Record<AbilitySlot, AbilityDef> = {
  slash: {
    id: 'slash',
    name: 'Sunsteel Swing',
    hotkey: 'J',
    cost: 0,
    cooldown: 0.28,
    color: '#ffd166',
    description:
      'Swing in a golden arc. The third tap delivers a big bonk and charges extra Sunbeam.',
    flavor: 'Forged in the cozy morning light of the vale.',
  },
  dash: {
    id: 'dash',
    name: 'Emberstep',
    hotkey: 'K',
    cost: 0,
    cooldown: 0.9,
    color: '#fca5a5',
    description: 'Zip forward in a leaf swirl, briefly dodging incoming bumps.',
    flavor: 'A playful spark on the autumn breeze.',
  },
  cleave: {
    id: 'cleave',
    name: 'Dawnbreaker',
    hotkey: 'Q',
    cost: 40,
    cooldown: 0,
    color: '#fde047',
    description:
      'Pop a bright sunburst ring around you that dazzles and topples nearby gnomes.',
    flavor: 'Brighter than a meadow full of sunflowers.',
  },
  blaster: {
    id: 'blaster',
    name: 'Sun Blaster',
    hotkey: 'N',
    cost: 0,
    cooldown: 0.16,
    color: '#38bdf8',
    description:
      'Fire your equipped gadget (Dawn Buster, Starfall Saw, Amber Shield, or Synapse Chain). Hold AIM to charge! Tab or 1–4 switches.',
    flavor: 'Tinkered from starlight cells and garden gears.',
  },
  boomerang: {
    id: 'boomerang',
    name: 'Sunsteel Boomerang',
    hotkey: 'X',
    cost: 0,
    cooldown: 0,
    color: '#7dd3fc',
    description:
      'Toss a curving boomerang that chills gnomes, opens crates, gathers loot & zips back home.',
    flavor: 'What leaves your hand always finds its way home.',
  },
  glide: {
    id: 'glide',
    name: 'Hang-Glider',
    hotkey: 'H',
    cost: 0,
    cooldown: 9.0,
    color: '#f87171',
    description:
      'Open a delta wing glider soaring far past hills and rivers with a gentle landing. 9s reset.',
    flavor: 'Ride the autumn thermals across the realm.',
  },
  interact: {
    id: 'interact',
    name: 'Hearth',
    hotkey: 'T',
    cost: 0,
    cooldown: 0,
    color: '#86efac',
    description: 'Chat with villagers, enter cozy doors, open treasure chests, or sip a tonic.',
    flavor: 'Every hearth keeps a story.',
  },
};

export function pct(v: number, max: number): number {
  if (!Number.isFinite(v) || !Number.isFinite(max) || max <= 0) return 0;
  return Math.max(0, Math.min(1, v / max));
}
