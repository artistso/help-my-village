/**
 * Singleplayer 3D Animation State Machine, Motion Matching & Analytical
 * Two-Bone IK Foot Placement for Help! My Village!.
 *
 * Pure zero-allocation runtime inside `useFrame` — every solver writes into
 * caller-supplied scratch structs so 60fps mobile & desktop stay GC-free.
 */
import * as THREE from 'three';
import {getGroundHeight} from './worldCollision';

// ---------------------------------------------------------------------------
// 1. Animation State Machine (Locomotion + Combat + Air + DBNO)
// ---------------------------------------------------------------------------

export type AnimStateId =
  | 'idle'
  | 'walk'
  | 'run'
  | 'turn_in_place'
  | 'dash'
  | 'jump_rise'
  | 'fall'
  | 'land'
  | 'attack_1'
  | 'attack_2'
  | 'attack_3'
  | 'cleave'
  | 'downed'
  | 'stagger'
  | 'kneel';

export interface AnimTransitionInput {
  speed: number;
  maxSpeed: number;
  yawRate: number;
  grounded: boolean;
  vy: number;
  justLanded: boolean;
  dashing: boolean;
  downed: boolean;
  staggered?: boolean;
  kneeling?: boolean;
  comboStep: number; // 0 | 1 | 2 | 3
  attackActive: boolean;
  cleaveActive: boolean;
}

export interface LocomotionFSM {
  state: AnimStateId;
  prevState: AnimStateId;
  stateTime: number;
  blendAlpha: number; // 0 -> 1 cross-fade from prevState to state
  blendDuration: number;
  /** Advances the FSM and returns the active state id. */
  update: (dt: number, input: AnimTransitionInput) => AnimStateId;
  /** Hard-resets FSM on respawn / level restart. */
  reset: () => void;
}

function resolveBlendDuration(from: AnimStateId, to: AnimStateId): number {
  if (to === 'dash' || to === 'attack_1' || to === 'attack_2' || to === 'attack_3') return 0.06;
  if (to === 'cleave' || to === 'land') return 0.08;
  if (to === 'jump_rise') return 0.07;
  if (to === 'downed' || to === 'stagger' || to === 'kneel') return 0.14;
  if (from === 'idle' && (to === 'walk' || to === 'run')) return 0.12;
  return 0.16;
}

function pickNextState(cur: AnimStateId, input: AnimTransitionInput): AnimStateId {
  // Highest-priority overrides (interrupt anything)
  if (input.downed) return 'downed';
  if (input.kneeling) return 'kneel';
  if (input.staggered) return 'stagger';
  if (input.dashing) return 'dash';

  // Active combat states
  if (input.cleaveActive) return 'cleave';
  if (input.attackActive) {
    if (input.comboStep === 3) return 'attack_3';
    if (input.comboStep === 2) return 'attack_2';
    return 'attack_1';
  }

  // Airborne & landing recovery states
  if (!input.grounded) {
    return input.vy > 0.35 ? 'jump_rise' : 'fall';
  }
  if (input.justLanded) return 'land';
  if (cur === 'land') {
    // Allow early locomotion exit out of land compression once moving briskly
    if (input.speed > input.maxSpeed * 0.38) return 'run';
  }

  // Ground locomotion & turn-in-place
  const speedRatio = input.speed / Math.max(0.5, input.maxSpeed);
  if (speedRatio > 0.58) return 'run';
  if (speedRatio > 0.08) return 'walk';
  if (Math.abs(input.yawRate) > 2.4) return 'turn_in_place';
  return 'idle';
}

export function createLocomotionFSM(): LocomotionFSM {
  let state: AnimStateId = 'idle';
  let prevState: AnimStateId = 'idle';
  let stateTime = 0;
  let blendAlpha = 1;
  let blendDuration = 0.14;

  return {
    get state() {
      return state;
    },
    get prevState() {
      return prevState;
    },
    get stateTime() {
      return stateTime;
    },
    get blendAlpha() {
      return blendAlpha;
    },
    get blendDuration() {
      return blendDuration;
    },
    update(dt: number, input: AnimTransitionInput): AnimStateId {
      const safeDt = Math.max(0, dt);
      let next = pickNextState(state, input);

      // Keep landing squash briefly visible (~0.20s) before settling to idle/walk
      if (state === 'land' && next === 'idle' && stateTime < 0.2) {
        next = 'land';
      }

      if (next !== state) {
        prevState = state;
        state = next;
        stateTime = 0;
        blendDuration = resolveBlendDuration(prevState, state);
        blendAlpha = 0;
      } else {
        stateTime += safeDt;
        blendAlpha = Math.min(1, blendAlpha + safeDt / Math.max(0.01, blendDuration));
      }

      return state;
    },
    reset() {
      state = 'idle';
      prevState = 'idle';
      stateTime = 0;
      blendAlpha = 1;
      blendDuration = 0.14;
    },
  };
}

// ---------------------------------------------------------------------------
// 2. Motion Matching Database & Best-Pose Selector
// ---------------------------------------------------------------------------

export interface MotionClipDescriptor {
  readonly id:
    | 'idle_stand'
    | 'walk_slow'
    | 'walk_brisk'
    | 'run_sprint'
    | 'pivot_left'
    | 'pivot_right'
    | 'dash_burst'
    | 'crawl_downed'
    | 'air_leap'
    | 'land_brace';
  /** Normalized forward speed feature (0..2.5). */
  readonly speedFeat: number;
  /** Signed yaw-rate feature (rad/s). */
  readonly turnFeat: number;
  /** Grounded indicator (1 = ground, 0 = air). */
  readonly groundFeat: number;
  /** Special posture weights. */
  readonly dashFeat: number;
  readonly downedFeat: number;
  /** Playback & kinematic styling produced by this clip. */
  readonly strideFreq: number;
  readonly strideLength: number; // world units per full L+R cycle
  readonly swingAmp: number;
  readonly leanForward: number;
  readonly bankFactor: number;
  readonly bounceAmp: number;
  readonly hipDropBase: number;
}

export const MOTION_CLIP_DB: readonly MotionClipDescriptor[] = [
  {
    id: 'idle_stand',
    speedFeat: 0.0,
    turnFeat: 0.0,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 0,
    strideLength: 1.0,
    swingAmp: 0,
    leanForward: 0,
    bankFactor: 0,
    bounceAmp: 0.014,
    hipDropBase: 0,
  },
  {
    id: 'walk_slow',
    speedFeat: 0.32,
    turnFeat: 0.0,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 6.2,
    strideLength: 2.35,
    swingAmp: 0.34,
    leanForward: 0.04,
    bankFactor: 0.035,
    bounceAmp: 0.045,
    hipDropBase: 0.01,
  },
  {
    id: 'walk_brisk',
    speedFeat: 0.68,
    turnFeat: 0.0,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 9.2,
    strideLength: 2.85,
    swingAmp: 0.56,
    leanForward: 0.09,
    bankFactor: 0.05,
    bounceAmp: 0.075,
    hipDropBase: 0.02,
  },
  {
    id: 'run_sprint',
    speedFeat: 1.05,
    turnFeat: 0.0,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 12.6,
    strideLength: 3.4,
    swingAmp: 0.82,
    leanForward: 0.16,
    bankFactor: 0.07,
    bounceAmp: 0.11,
    hipDropBase: 0.04,
  },
  {
    id: 'pivot_left',
    speedFeat: 0.35,
    turnFeat: 4.5,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 7.4,
    strideLength: 2.2,
    swingAmp: 0.38,
    leanForward: 0.05,
    bankFactor: 0.11,
    bounceAmp: 0.04,
    hipDropBase: 0.03,
  },
  {
    id: 'pivot_right',
    speedFeat: 0.35,
    turnFeat: -4.5,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 7.4,
    strideLength: 2.2,
    swingAmp: 0.38,
    leanForward: 0.05,
    bankFactor: 0.11,
    bounceAmp: 0.04,
    hipDropBase: 0.03,
  },
  {
    id: 'dash_burst',
    speedFeat: 2.35,
    turnFeat: 0.0,
    groundFeat: 1,
    dashFeat: 1,
    downedFeat: 0,
    strideFreq: 18.0,
    strideLength: 4.6,
    swingAmp: 0.95,
    leanForward: 0.34,
    bankFactor: 0.09,
    bounceAmp: 0.03,
    hipDropBase: 0.09,
  },
  {
    id: 'crawl_downed',
    speedFeat: 0.25,
    turnFeat: 0.0,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 1,
    strideFreq: 4.2,
    strideLength: 1.5,
    swingAmp: 0.28,
    leanForward: 0.38,
    bankFactor: 0.04,
    bounceAmp: 0.02,
    hipDropBase: 0.26,
  },
  {
    id: 'air_leap',
    speedFeat: 0.7,
    turnFeat: 0.0,
    groundFeat: 0,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 0,
    strideLength: 1.0,
    swingAmp: 0.22,
    leanForward: 0.1,
    bankFactor: 0.04,
    bounceAmp: 0,
    hipDropBase: 0,
  },
  {
    id: 'land_brace',
    speedFeat: 0.15,
    turnFeat: 0.0,
    groundFeat: 1,
    dashFeat: 0,
    downedFeat: 0,
    strideFreq: 0,
    strideLength: 1.0,
    swingAmp: 0.1,
    leanForward: 0.14,
    bankFactor: 0,
    bounceAmp: 0,
    hipDropBase: 0.14,
  },
];

export interface MotionMatchQuery {
  speedNorm: number; // speed / maxSpeed
  yawRate: number; // rad/s
  grounded: boolean;
  dashing: boolean;
  downed: boolean;
  justLanded: boolean;
}

export interface MotionMatcherState {
  activeClip: MotionClipDescriptor;
  /** Accumulated stride phase in radians (2π = 1 complete L+R step cycle). */
  phase: number;
  /** Previous sin(phase) for exact foot-plant zero-crossing SFX detection. */
  prevSin: number;
  /** True on the exact frame a foot strikes the ground. */
  footPlantLeft: boolean;
  footPlantRight: boolean;
  /** Smoothly blended output parameters. */
  swingAmp: number;
  leanForward: number;
  bankAngle: number;
  bounceAmp: number;
  hipDrop: number;
  /** Match cost of the chosen clip (lower = tighter match). */
  matchCost: number;
}

export function createMotionMatcher(): MotionMatcherState {
  return {
    activeClip: MOTION_CLIP_DB[0],
    phase: 0,
    prevSin: 0,
    footPlantLeft: false,
    footPlantRight: false,
    swingAmp: 0,
    leanForward: 0,
    bankAngle: 0,
    bounceAmp: 0.014,
    hipDrop: 0,
    matchCost: 0,
  };
}

/**
 * Evaluates all clips in `MOTION_CLIP_DB` against live velocity/heading/posture
 * features and selects the lowest-cost clip with hysteresis to prevent chatter.
 * Also advances `phase` proportional to real travel distance so feet never slide!
 */
export function updateMotionMatcher(
  ms: MotionMatcherState,
  dt: number,
  speed: number,
  query: MotionMatchQuery,
): MotionClipDescriptor {
  const safeDt = Math.max(0, dt);
  const gFeat = query.grounded ? 1 : 0;
  const dFeat = query.dashing ? 1 : 0;
  const dnFeat = query.downed ? 1 : 0;

  let bestClip = ms.activeClip;
  let bestCost = Infinity;

  for (let i = 0; i < MOTION_CLIP_DB.length; i++) {
    const c = MOTION_CLIP_DB[i];
    let cost =
      Math.abs(c.speedFeat - query.speedNorm) * 2.1 +
      Math.abs(c.turnFeat - THREE.MathUtils.clamp(query.yawRate, -6, 6)) * 0.18 +
      Math.abs(c.groundFeat - gFeat) * 6.0 +
      Math.abs(c.dashFeat - dFeat) * 8.0 +
      Math.abs(c.downedFeat - dnFeat) * 10.0;

    // Slight boost for land_brace on landing frame
    if (c.id === 'land_brace') {
      cost = query.justLanded ? 0.05 : cost + 5.0;
    }

    // Hysteresis prevents rapid flip-flopping on noisy stick edges
    if (c.id === ms.activeClip.id) {
      cost -= 0.18;
    }

    if (cost < bestCost) {
      bestCost = cost;
      bestClip = c;
    }
  }

  ms.activeClip = bestClip;
  ms.matchCost = bestCost;

  // Distance-locked stride phase advancement (prevents visual foot sliding!)
  ms.footPlantLeft = false;
  ms.footPlantRight = false;
  if (query.grounded && speed > 0.18 && bestClip.strideLength > 0.1) {
    const cycleDelta = (speed * safeDt) / bestClip.strideLength;
    ms.phase = (ms.phase + cycleDelta * Math.PI * 2) % (Math.PI * 2);
    const curSin = Math.sin(ms.phase);
    if (ms.prevSin < 0 && curSin >= 0) ms.footPlantLeft = true;
    else if (ms.prevSin > 0 && curSin <= 0) ms.footPlantRight = true;
    ms.prevSin = curSin;
  } else {
    // Settle phase softly toward neutral standing stance
    ms.prevSin = Math.sin(ms.phase);
  }

  // Exponentially smooth matched pose outputs
  const damp = 1 - Math.exp(-safeDt * 13);
  const clampedTurn = THREE.MathUtils.clamp(query.yawRate, -7, 7);
  const targetBank = -clampedTurn * bestClip.bankFactor;

  ms.swingAmp = THREE.MathUtils.lerp(ms.swingAmp, bestClip.swingAmp, damp);
  ms.leanForward = THREE.MathUtils.lerp(ms.leanForward, bestClip.leanForward, damp);
  ms.bankAngle = THREE.MathUtils.lerp(ms.bankAngle, targetBank, damp);
  ms.bounceAmp = THREE.MathUtils.lerp(ms.bounceAmp, bestClip.bounceAmp, damp);
  ms.hipDrop = THREE.MathUtils.lerp(ms.hipDrop, bestClip.hipDropBase, damp);

  return bestClip;
}

// ---------------------------------------------------------------------------
// 3. Analytical Two-Bone IK Leg Solver & Terrain-Conforming Foot Placement
// ---------------------------------------------------------------------------

export interface IKLegPose {
  /** Hip pitch angle (radians, Three.js rotation.x around hip pivot). */
  hipPitch: number;
  /** Knee bend angle (radians, >= 0 bends lower shin backward). */
  kneePitch: number;
  /** Ankle counter-pitch keeping foot sole flush with the ground slope. */
  anklePitch: number;
  /** Vertical terrain height delta under this foot relative to root Y. */
  groundOffsetY: number;
  /** Current world-space stride clearance height. */
  liftY: number;
}

export interface BipedIKResult {
  pelvisOffsetY: number;
  slopePitch: number;
  slopeRoll: number;
  left: IKLegPose;
  right: IKLegPose;
}

export interface QuadrupedIKResult {
  bodyOffsetY: number;
  bodyPitch: number;
  bodyRoll: number;
  flOffsetY: number;
  frOffsetY: number;
  blOffsetY: number;
  brOffsetY: number;
}

export function createBipedIKResult(): BipedIKResult {
  return {
    pelvisOffsetY: 0,
    slopePitch: 0,
    slopeRoll: 0,
    left: {hipPitch: 0, kneePitch: 0, anklePitch: 0, groundOffsetY: 0, liftY: 0},
    right: {hipPitch: 0, kneePitch: 0, anklePitch: 0, groundOffsetY: 0, liftY: 0},
  };
}

export function createQuadrupedIKResult(): QuadrupedIKResult {
  return {
    bodyOffsetY: 0,
    bodyPitch: 0,
    bodyRoll: 0,
    flOffsetY: 0,
    frOffsetY: 0,
    blOffsetY: 0,
    brOffsetY: 0,
  };
}

/**
 * Exact analytical law-of-cosines two-bone IK solver for a leg authored
 * hanging along `-Y` from hip pivot, facing `-Z` forward.
 *
 * Writes `hipPitch`, `kneePitch`, and `anklePitch` directly into `out`.
 */
export function solveTwoBoneLegIK(
  targetY: number, // negative downward distance from hip (e.g. -0.68)
  targetZ: number, // forward (-Z) / backward (+Z) reach
  upperLen: number,
  lowerLen: number,
  slopePitch: number,
  out: IKLegPose,
): void {
  const maxReach = Math.max(0.05, upperLen + lowerLen - 0.012);
  const minReach = Math.max(0.04, Math.abs(upperLen - lowerLen) + 0.02);
  const rawDist = Math.hypot(targetY, targetZ);
  const dist = Math.max(minReach, Math.min(maxReach, rawDist));

  // Direction angle from straight down (-Y) toward forward (-Z)
  const dirAngle = Math.atan2(-targetZ, Math.max(0.02, -targetY));

  // Interior hip angle via law of cosines
  const cosHip = THREE.MathUtils.clamp(
    (upperLen * upperLen + dist * dist - lowerLen * lowerLen) / (2 * upperLen * dist),
    -1,
    1,
  );
  const hipBend = Math.acos(cosHip);

  // Interior knee bend angle (0 = straight leg, > 0 bends shin backward)
  const cosKnee = THREE.MathUtils.clamp(
    (upperLen * upperLen + lowerLen * lowerLen - dist * dist) / (2 * upperLen * lowerLen),
    -1,
    1,
  );
  const kneeBend = Math.PI - Math.acos(cosKnee);

  // In Three.js right-handed space (+X right, +Y up, -Z forward):
  // +rotation.x swings a downward (-Y) thigh forward toward -Z.
  out.hipPitch = dirAngle + hipBend;
  out.kneePitch = -kneeBend;
  // Counter-rotate ankle so the sole stays flat against the terrain slope!
  out.anklePitch = -(out.hipPitch + out.kneePitch) + slopePitch * 0.72;
}

/**
 * Samples local ground slope `(pitch, roll)` in the character's heading frame
 * using central finite differences on `getGroundHeight`.
 */
export function sampleTerrainSlope(
  wx: number,
  wz: number,
  rotY: number,
  sampleDist = 0.28,
): {pitch: number; roll: number} {
  const fwdX = -Math.sin(rotY);
  const fwdZ = -Math.cos(rotY);
  const rightX = Math.cos(rotY);
  const rightZ = -Math.sin(rotY);

  const hF = getGroundHeight(wx + fwdX * sampleDist, wz + fwdZ * sampleDist);
  const hB = getGroundHeight(wx - fwdX * sampleDist, wz - fwdZ * sampleDist);
  const hR = getGroundHeight(wx + rightX * sampleDist, wz + rightZ * sampleDist);
  const hL = getGroundHeight(wx - rightX * sampleDist, wz - rightZ * sampleDist);

  const pitch = Math.atan2(hF - hB, sampleDist * 2);
  const roll = Math.atan2(hL - hR, sampleDist * 2);
  return {
    pitch: THREE.MathUtils.clamp(pitch, -0.45, 0.45),
    roll: THREE.MathUtils.clamp(roll, -0.45, 0.45),
  };
}

/**
 * Computes full biped foot placement IK against the real heightfield for any
 * humanoid character (Hero, Allies, Stone Sentinels, The Shadowed Monolith).
 */
export function sampleBipedFootIK(
  wx: number,
  wy: number,
  wz: number,
  rotY: number,
  hipOffsetX: number,
  hipHeight: number,
  upperLen: number,
  lowerLen: number,
  stridePhase: number,
  strideReach: number,
  liftHeight: number,
  maxFootOffset: number,
  out: BipedIKResult,
): BipedIKResult {
  const fwdX = -Math.sin(rotY);
  const fwdZ = -Math.cos(rotY);
  const rightX = Math.cos(rotY);
  const rightZ = -Math.sin(rotY);

  const sL = Math.sin(stridePhase);
  const sR = Math.sin(stridePhase + Math.PI);
  const cL = Math.max(0, Math.cos(stridePhase));
  const cR = Math.max(0, Math.cos(stridePhase + Math.PI));

  const zL = -sL * strideReach; // negative Z is forward
  const zR = -sR * strideReach;
  const liftL = cL * liftHeight;
  const liftR = cR * liftHeight;

  // World-space foot probe coordinates
  const lFootX = wx - rightX * hipOffsetX + fwdX * (-zL);
  const lFootZ = wz - rightZ * hipOffsetX + fwdZ * (-zL);
  const rFootX = wx + rightX * hipOffsetX + fwdX * (-zR);
  const rFootZ = wz + rightZ * hipOffsetX + fwdZ * (-zR);

  const gL = getGroundHeight(lFootX, lFootZ);
  const gR = getGroundHeight(rFootX, rFootZ);

  const rawOffL = THREE.MathUtils.clamp(gL - wy, -maxFootOffset, maxFootOffset);
  const rawOffR = THREE.MathUtils.clamp(gR - wy, -maxFootOffset, maxFootOffset);

  // Drop pelvis only enough so the LOWER foot remains comfortably planted!
  const pelvisOff = Math.min(0, Math.min(rawOffL, rawOffR));
  out.pelvisOffsetY = pelvisOff;

  const slope = sampleTerrainSlope(wx, wz, rotY, Math.max(0.28, hipOffsetX * 1.4));
  out.slopePitch = slope.pitch;
  out.slopeRoll = slope.roll;

  const hipWorldY = hipHeight + pelvisOff;
  const footTargetYL = rawOffL + liftL - hipWorldY;
  const footTargetYR = rawOffR + liftR - hipWorldY;

  out.left.groundOffsetY = rawOffL;
  out.left.liftY = liftL;
  out.right.groundOffsetY = rawOffR;
  out.right.liftY = liftR;

  solveTwoBoneLegIK(footTargetYL, zL, upperLen, lowerLen, slope.pitch, out.left);
  solveTwoBoneLegIK(footTargetYR, zR, upperLen, lowerLen, slope.pitch, out.right);

  return out;
}

/**
 * Computes terrain-conforming 4-paw IK offsets + torso pitch & roll for
 * quadruped companions (dog & both kitties!) on stairs, terraces & hills.
 */
export function sampleQuadrupedFootIK(
  wx: number,
  wy: number,
  wz: number,
  rotY: number,
  halfWidth: number,
  halfLength: number,
  maxOffset: number,
  out: QuadrupedIKResult,
): QuadrupedIKResult {
  const fwdX = -Math.sin(rotY);
  const fwdZ = -Math.cos(rotY);
  const rightX = Math.cos(rotY);
  const rightZ = -Math.sin(rotY);

  const hFL = getGroundHeight(wx - rightX * halfWidth + fwdX * halfLength, wz - rightZ * halfWidth + fwdZ * halfLength);
  const hFR = getGroundHeight(wx + rightX * halfWidth + fwdX * halfLength, wz + rightZ * halfWidth + fwdZ * halfLength);
  const hBL = getGroundHeight(wx - rightX * halfWidth - fwdX * halfLength, wz - rightZ * halfWidth - fwdZ * halfLength);
  const hBR = getGroundHeight(wx + rightX * halfWidth - fwdX * halfLength, wz + rightZ * halfWidth - fwdZ * halfLength);

  out.flOffsetY = THREE.MathUtils.clamp(hFL - wy, -maxOffset, maxOffset);
  out.frOffsetY = THREE.MathUtils.clamp(hFR - wy, -maxOffset, maxOffset);
  out.blOffsetY = THREE.MathUtils.clamp(hBL - wy, -maxOffset, maxOffset);
  out.brOffsetY = THREE.MathUtils.clamp(hBR - wy, -maxOffset, maxOffset);

  const frontAvg = (out.flOffsetY + out.frOffsetY) * 0.5;
  const backAvg = (out.blOffsetY + out.brOffsetY) * 0.5;
  const leftAvg = (out.flOffsetY + out.blOffsetY) * 0.5;
  const rightAvg = (out.frOffsetY + out.brOffsetY) * 0.5;

  out.bodyOffsetY = THREE.MathUtils.clamp((frontAvg + backAvg) * 0.5, -maxOffset, maxOffset);
  out.bodyPitch = THREE.MathUtils.clamp(Math.atan2(frontAvg - backAvg, halfLength * 2), -0.4, 0.4);
  out.bodyRoll = THREE.MathUtils.clamp(Math.atan2(leftAvg - rightAvg, halfWidth * 2), -0.35, 0.35);

  return out;
}

/**
 * Shared live snapshot pushed from `Game.tsx` to `HeroVisual` inside `useFrame`
 * (zero React state churn — drives animation state, matched clip & IK foot/slope rig!).
 */
export interface HeroMotionSnapshot {
  state: AnimStateId;
  clipId: MotionClipDescriptor['id'];
  phase: number;
  speedNorm: number;
  leanForward: number;
  bankAngle: number;
  bounceAmp: number;
  hipDrop: number;
  blendAlpha: number;
  slopePitch: number;
  slopeRoll: number;
  leftFootOffsetY: number;
  rightFootOffsetY: number;
  landSquash: number; // 0..1 momentary knee-compression on landing
}

export function createHeroMotionSnapshot(): HeroMotionSnapshot {
  return {
    state: 'idle',
    clipId: 'idle_stand',
    phase: 0,
    speedNorm: 0,
    leanForward: 0,
    bankAngle: 0,
    bounceAmp: 0.014,
    hipDrop: 0,
    blendAlpha: 1,
    slopePitch: 0,
    slopeRoll: 0,
    leftFootOffsetY: 0,
    rightFootOffsetY: 0,
    landSquash: 0,
  };
}
