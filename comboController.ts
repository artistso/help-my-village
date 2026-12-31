/** Active melee combo chain step (0 = idle/reset, 1..3 = attack chain). */
export type ComboChain = 0 | 1 | 2 | 3;
export type ActiveComboStep = 1 | 2 | 3;

/** Seconds allowed between consecutive attacks before the chain resets. */
export const COMBO_WINDOW = 0.55;
/** Maximum attacks in a single melee combo chain. */
export const COMBO_MAX_CHAIN = 3;

export interface ComboStepProfile {
  readonly step: ActiveComboStep;
  readonly label: 'Light Slash' | 'Second Slash' | 'Heavy Finisher';
  readonly damageMult: number;
  readonly rangeMult: number;
  readonly critChance: number;
  readonly knockback: number;
  readonly bossKnockback: number;
  readonly lunge: number;
  readonly cooldown: number;
  readonly focusGain: number;
  readonly focusCritGain: number;
  readonly shake: number;
  readonly hitstop: number;
  readonly rimIntensity: number;
  readonly arcRadius: number;
  readonly arcColor: string;
}

/**
 * Distinct feel & combat tuning for each step of the 3-hit combo:
 * - chain 1 -> light slash
 * - chain 2 -> second slash
 * - chain 3 -> heavy finisher
 */
export const COMBO_STEP_PROFILES: Record<ActiveComboStep, ComboStepProfile> = {
  1: {
    step: 1,
    label: 'Light Slash',
    damageMult: 1.0,
    rangeMult: 1.0,
    critChance: 0.16,
    knockback: 5.8,
    bossKnockback: 2.0,
    lunge: 0.22,
    cooldown: 0.24,
    focusGain: 10,
    focusCritGain: 14,
    shake: 0.12,
    hitstop: 0,
    rimIntensity: 0.72,
    arcRadius: 1.0,
    arcColor: '#ffd166',
  },
  2: {
    step: 2,
    label: 'Second Slash',
    damageMult: 1.18,
    rangeMult: 1.08,
    critChance: 0.22,
    knockback: 6.6,
    bossKnockback: 2.2,
    lunge: 0.28,
    cooldown: 0.25,
    focusGain: 12,
    focusCritGain: 16,
    shake: 0.16,
    hitstop: 0.02,
    rimIntensity: 0.95,
    arcRadius: 1.14,
    arcColor: '#ffbe4f',
  },
  3: {
    step: 3,
    label: 'Heavy Finisher',
    damageMult: 1.55,
    rangeMult: 1.24,
    critChance: 0.38,
    knockback: 8.6,
    bossKnockback: 3.1,
    lunge: 0.36,
    cooldown: 0.34,
    focusGain: 15,
    focusCritGain: 20,
    shake: 0.28,
    hitstop: 0.055,
    rimIntensity: 1.55,
    arcRadius: 1.42,
    arcColor: '#ffe9a3',
  },
};

export interface ComboController {
  /** Advances the attack chain (1 -> 2 -> 3 -> 1) and returns the active step. */
  registerAttack: () => ActiveComboStep;
  /** Advances the combo timer and clears the chain once COMBO_WINDOW elapses. */
  update: (dt: number) => void;
  /** Returns the current chain step (0 when idle). */
  getChain: () => ComboChain;
  /** Returns remaining combo window fraction (0..1). */
  getWindowRatio: () => number;
  /** Immediately resets the combo chain to idle. */
  resetCombo: () => void;
}

/**
 * Stateful 3-hit melee combo controller (0.55s window, 3-step chain) designed
 * to live inside a ref for zero-GC 60fps updates.
 */
export function createComboController(
  windowSec = COMBO_WINDOW,
  maxChain = COMBO_MAX_CHAIN,
): ComboController {
  let chain: number = 0;
  let timeSinceLast: number = 999;

  return {
    registerAttack(): ActiveComboStep {
      if (timeSinceLast <= windowSec && chain < maxChain) {
        chain += 1;
      } else {
        chain = 1;
      }
      timeSinceLast = 0;
      return Math.min(3, Math.max(1, chain)) as ActiveComboStep;
    },

    update(dt: number): void {
      timeSinceLast += dt;
      if (timeSinceLast > windowSec && chain > 0) {
        chain = 0;
      }
    },

    getChain(): ComboChain {
      return Math.min(3, Math.max(0, chain)) as ComboChain;
    },

    getWindowRatio(): number {
      if (chain === 0) return 0;
      return Math.max(0, Math.min(1, 1 - timeSinceLast / Math.max(0.001, windowSec)));
    },

    resetCombo(): void {
      chain = 0;
      timeSinceLast = 999;
    },
  };
}
