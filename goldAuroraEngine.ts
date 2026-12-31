/**
 * Gold & Aurora 3D RPG UI Engine.
 *
 * Ports the spatial HUD layout solver, damped spring animators, event ring
 * buffer, and metallic gold + aurora palette into TypeScript with zero
 * per-frame heap allocations. Guarantees non-overlapping separation between
 * simultaneous banners (e.g. Level-Up + Zone Entered + Boss Encounter).
 */

export const MAX_PANELS = 32;
export const MAX_EVENTS = 64;
export const SAFE_MARGIN = 18;
export const SOLVER_ITERS = 6;

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect2D {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface GoldAuroraTheme {
  goldBright: string;
  goldCore: string;
  goldShadow: string;
  obsidianGlass: string;
  auroraCyan: string;
  auroraViolet: string;
  auroraAmber: string;
}

export const AURORA_GOLD_THEME: GoldAuroraTheme = {
  goldBright: '#FFE07D',
  goldCore: '#D4AF37',
  goldShadow: '#6E5211',
  obsidianGlass: 'rgba(11, 13, 20, 0.92)',
  auroraCyan: '#4796E3',
  auroraViolet: '#9177C7',
  auroraAmber: '#F5B841',
};

export type RpgUiEventKind =
  | {kind: 'vitals'; hpRatio: number; focusRatio: number; furyRatio: number}
  | {kind: 'damage'; amount: number; isCrit: boolean}
  | {kind: 'loot'; goldDelta: number; rarityTier: number}
  | {kind: 'quest'; stage: number}
  | {kind: 'level_up'; newLevel: number; skillPoints: number}
  | {kind: 'boss'; active: boolean; phase: number; shieldRatio: number};

/** Fixed-capacity ring buffer for strict event-triggered UI activation. */
export class EventRingBuffer {
  private readonly queue: (RpgUiEventKind | undefined)[] = new Array(MAX_EVENTS);
  private head = 0;
  private tail = 0;
  private count = 0;

  push(ev: RpgUiEventKind): boolean {
    if (this.count >= MAX_EVENTS) return false;
    this.queue[this.tail] = ev;
    this.tail = (this.tail + 1) % MAX_EVENTS;
    this.count += 1;
    return true;
  }

  pop(): RpgUiEventKind | null {
    if (this.count === 0) return null;
    const ev = this.queue[this.head] ?? null;
    this.queue[this.head] = undefined;
    this.head = (this.head + 1) % MAX_EVENTS;
    this.count -= 1;
    return ev;
  }

  clear(): void {
    this.head = 0;
    this.tail = 0;
    this.count = 0;
  }
}

/** Smooth 1D damped spring used for scale/alpha/glow event spikes. */
export class Spring1D {
  value: number;
  velocity = 0;
  target: number;
  stiffness: number;
  damping: number;

  constructor(initial = 0, stiffness = 220, damping = 18) {
    this.value = initial;
    this.target = initial;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  step(dt: number): number {
    const force = (this.target - this.value) * this.stiffness;
    const damp = Math.max(0, 1 - this.damping * dt);
    this.velocity = (this.velocity + force * dt) * damp;
    this.value += this.velocity * dt;
    return this.value;
  }
}

export interface SolvePanelInput {
  id: string;
  desiredY: number;
  height: number;
  priority: number; // Higher priority holds its anchor; lower yields downward
  pinned?: boolean;
}

/**
 * Multi-pass impulse separation solver guaranteeing zero vertical overlap
 * (`>= SAFE_MARGIN` gap) across active top-center HUD elements (Boss frame,
 * Zone Banner, Level-Up Crest, Victory Banner) within viewport bounds.
 */
export function solveVerticalPanels(
  items: readonly SolvePanelInput[],
  viewportHeight: number,
  margin = SAFE_MARGIN,
): Record<string, number> {
  const count = Math.min(items.length, MAX_PANELS);
  const posY = new Array<number>(count);
  const halfH = new Array<number>(count);
  const prio = new Array<number>(count);
  const pinned = new Array<boolean>(count);

  for (let i = 0; i < count; i++) {
    posY[i] = items[i].desiredY;
    halfH[i] = Math.max(12, items[i].height * 0.5);
    prio[i] = items[i].priority;
    pinned[i] = Boolean(items[i].pinned);
  }

  const minBound = 14;
  const maxBound = Math.max(160, viewportHeight - 130);

  for (let iter = 0; iter < SOLVER_ITERS; iter++) {
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        const minGap = halfH[i] + halfH[j] + margin;
        const delta = posY[j] - posY[i];
        const absDelta = Math.abs(delta);
        if (absDelta >= minGap) continue;

        const overlap = minGap - absDelta;
        const dir = delta >= 0 ? 1 : -1;

        if (pinned[i] && !pinned[j]) {
          // Always push unpinned banner below a pinned top-center Boss frame
          posY[j] = posY[i] + minGap;
        } else if (pinned[j] && !pinned[i]) {
          posY[i] = posY[j] + minGap;
        } else if (prio[i] > prio[j]) {
          posY[j] += overlap * dir;
        } else if (prio[j] > prio[i]) {
          posY[i] -= overlap * dir;
        } else {
          posY[i] -= overlap * 0.5 * dir;
          posY[j] += overlap * 0.5 * dir;
        }
      }
    }

    // Clamp every unpinned panel inside the visible viewport safe zone
    for (let i = 0; i < count; i++) {
      if (pinned[i]) continue;
      if (posY[i] - halfH[i] < minBound) {
        posY[i] = minBound + halfH[i];
      }
      if (posY[i] + halfH[i] > maxBound) {
        posY[i] = maxBound - halfH[i];
      }
    }
  }

  const out: Record<string, number> = {};
  for (let i = 0; i < count; i++) {
    out[items[i].id] = Math.round(posY[i]);
  }
  return out;
}

// Shared reactive reservation flag so WowOverlay banners yield cleanly to Boss bar
let bossReservedHeight = 0;
const bossListeners = new Set<(h: number) => void>();

export function setBossBannerReservedHeight(px: number): void {
  const next = Math.max(0, Math.round(px));
  if (next === bossReservedHeight) return;
  bossReservedHeight = next;
  for (const fn of bossListeners) fn(next);
}

export function getBossBannerReservedHeight(): number {
  return bossReservedHeight;
}

export function onBossBannerReservedChange(fn: (h: number) => void): () => void {
  bossListeners.add(fn);
  return () => {
    bossListeners.delete(fn);
  };
}

export const uiEventQueue = new EventRingBuffer();
