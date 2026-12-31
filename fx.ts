// ------- 3D spell effects (drained by WowSpellFx) -------
export type SpellFxKind = 'slash' | 'nova' | 'impact' | 'buff';

export interface SpellFxEvent {
  kind: SpellFxKind;
  x: number;
  y: number;
  z: number;
  color: string;
  radius?: number;
  rotY?: number;
}

const MAX_QUEUE = 64;
const queue: SpellFxEvent[] = [];

export function triggerSpellFx(
  kind: SpellFxKind,
  x: number,
  y: number,
  z: number,
  color: string,
  opts: {radius?: number; rotY?: number} = {},
): void {
  if (queue.length >= MAX_QUEUE) queue.shift();
  queue.push({kind, x, y, z, color, radius: opts.radius, rotY: opts.rotY});
}

/** Moves queued 3D effects into `out` (caller-owned buffer to avoid GC). */
export function drainSpellFx(out: SpellFxEvent[]): void {
  if (queue.length === 0) return;
  for (let i = 0; i < queue.length; i++) out.push(queue[i]);
  queue.length = 0;
}

// ------- DOM banners (zone / level / boss / victory) -------
export type BannerKind = 'zone' | 'level' | 'boss' | 'victory';

export interface BannerEvent {
  kind: BannerKind;
  title: string;
  subtitle?: string;
  /** Optional custom eyebrow overriding default label (prevents "Entering" on non-location alerts!). */
  eyebrow?: string;
  durationMs?: number;
}

export interface BannerInstance extends BannerEvent {
  id: number;
}

type Listener<T> = (value: T) => void;

const BANNER_DEFAULT_MS: Record<BannerKind, number> = {
  zone: 2800,
  level: 2800,
  boss: 3000,
  victory: 4200,
};

const bannerListeners = new Set<Listener<BannerInstance>>();
let bannerSeq = 0;
let activeBannerTitle: string | null = null;
let activeBannerUntil = 0;
let bannerAdvanceTimer: ReturnType<typeof setTimeout> | null = null;
const bannerQueue: BannerEvent[] = [];

function emitBannerNow(ev: BannerEvent): void {
  const durationMs = ev.durationMs ?? BANNER_DEFAULT_MS[ev.kind];
  const inst: BannerInstance = {...ev, durationMs, id: ++bannerSeq};
  activeBannerTitle = ev.title;
  activeBannerUntil = performance.now() + durationMs;
  for (const fn of bannerListeners) fn(inst);
  if (bannerAdvanceTimer) clearTimeout(bannerAdvanceTimer);
  bannerAdvanceTimer = setTimeout(() => {
    bannerAdvanceTimer = null;
    activeBannerTitle = null;
    activeBannerUntil = 0;
    const next = bannerQueue.shift();
    if (next) emitBannerNow(next);
  }, durationMs);
}

export function onBanner(fn: Listener<BannerInstance>): () => void {
  bannerListeners.add(fn);
  return () => {
    bannerListeners.delete(fn);
  };
}

/**
 * Sequential deduplicating banner queue: shows one crest banner at a time,
 * drops duplicate consecutive titles already active or waiting, and queues
 * distinct alerts cleanly so simultaneous events never clutter the viewport.
 */
export function triggerBanner(ev: BannerEvent): void {
  if (activeBannerTitle && performance.now() < activeBannerUntil) {
    if (activeBannerTitle === ev.title) return;
    if (bannerQueue.some((q) => q.title === ev.title && q.kind === ev.kind)) return;
    if (bannerQueue.length >= 6) bannerQueue.shift();
    bannerQueue.push(ev);
    return;
  }
  emitBannerNow(ev);
}

// ------- Loot / chat log lines -------
export interface LootLine {
  id: number;
  text: string;
  color: string;
}

const lootListeners = new Set<Listener<LootLine>>();
let lootSeq = 0;

export function onLoot(fn: Listener<LootLine>): () => void {
  lootListeners.add(fn);
  return () => {
    lootListeners.delete(fn);
  };
}

export function pushLoot(text: string, color = '#ffe9a3'): void {
  const line: LootLine = {id: ++lootSeq, text, color};
  for (const fn of lootListeners) fn(line);
}
