/**
 * Shared zero-allocation optical effects bus synchronizing:
 * - Reactive Chromatic Aberration bursts on combat hits, parries, spells,
 *   Starlight Warp, Drift Turbo, boss enrages & cinematic shot cuts
 * - Lens Flare prismatic RGB dispersion spikes
 * - Subtle camera FOV punch (speed thrill + heavy impact kick)
 *
 * Pure mutable singleton read inside `useFrame` — zero React re-renders.
 */

export const cameraOpticsState = {
  /** Accessibility toggle: dramatically softens RGB splits, flare bursts & FOV kicks. */
  reducedEffects: false,
  /** Extra RGB offset magnitude (0..0.016) decaying smoothly each frame. */
  chromaSpike: 0,
  /** Current peak used for smooth exponential falloff. */
  chromaHold: 0,
  /** Directional angle (radians) of the RGB split vector. */
  chromaAngle: 0,
  /** Extra prismatic boost applied to MultiLensFlare shader uniforms (0..2.2). */
  flareChromaBoost: 0,
  /** Subtle FOV offset in degrees (speed thrill + impact kick). */
  fovPunch: 0,
  /** Cinematic intro focal-length offset in degrees (tighter on close-ups, wider on vistas). */
  introFovOffset: 0,
  /** Subtle cinematic intro camera roll angle (radians); strictly 0 during normal play. */
  introRoll: 0,
  /** Live speed-driven aberration (0..0.004) while galloping/warping. */
  speedChroma: 0,
};

/**
 * Triggers a punchy reactive chromatic aberration & optional lens-flare
 * dispersion pulse without triggering any React state update.
 */
export function triggerChromaticPulse(
  strength = 0.0055,
  angle?: number,
  flareBoost = 0.9,
  fovKick = 0,
): void {
  const comfortMult = cameraOpticsState.reducedEffects ? 0.18 : 1.0;
  const clamped = Math.min(0.016, Math.max(0, strength * comfortMult));
  if (clamped >= cameraOpticsState.chromaSpike * 0.72) {
    cameraOpticsState.chromaSpike = Math.max(cameraOpticsState.chromaSpike, clamped);
    cameraOpticsState.chromaAngle =
      angle !== undefined ? angle : Math.random() * Math.PI * 0.35 - Math.PI * 0.175;
  }
  cameraOpticsState.flareChromaBoost = Math.min(
    2.4,
    Math.max(cameraOpticsState.flareChromaBoost, flareBoost * comfortMult),
  );
  if (fovKick !== 0) {
    cameraOpticsState.fovPunch = Math.max(
      -3.5,
      Math.min(7.5, cameraOpticsState.fovPunch + fovKick * comfortMult),
    );
  }
}

/** Updates decaying optical pulses once per frame (zero allocations). */
export function stepCameraOptics(dt: number, speedRatio = 0): void {
  const st = cameraOpticsState;
  const clampedSpeed = Math.min(1, Math.max(0, speedRatio));
  const targetSpeedChroma = clampedSpeed > 0.35 ? (clampedSpeed - 0.35) * 0.0052 : 0;
  st.speedChroma += (targetSpeedChroma - st.speedChroma) * Math.min(1, dt * 6.5);

  if (st.chromaSpike > 0.00008) {
    st.chromaSpike *= Math.exp(-5.6 * dt);
  } else {
    st.chromaSpike = 0;
  }

  if (st.flareChromaBoost > 0.01) {
    st.flareChromaBoost *= Math.exp(-3.8 * dt);
  } else {
    st.flareChromaBoost = 0;
  }

  if (Math.abs(st.fovPunch) > 0.02) {
    st.fovPunch *= Math.exp(-6.2 * dt);
  } else {
    st.fovPunch = 0;
  }
}
