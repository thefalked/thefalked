import {
  FPS_DOWNGRADE_THRESHOLD,
  FPS_UPGRADE_THRESHOLD,
  nextHigherTier,
  nextLowerTier,
  type QualityTier,
} from "../../lib/quality";

export type FpsSampleState = {
  frames: number;
  elapsedMs: number;
  lowStreakMs: number;
  highStreakMs: number;
};

export function createFpsSampleState(): FpsSampleState {
  return { frames: 0, elapsedMs: 0, lowStreakMs: 0, highStreakMs: 0 };
}

export function sampleFps(
  state: FpsSampleState,
  deltaMs: number,
  tier: QualityTier,
): { tier: QualityTier; state: FpsSampleState } {
  const next: FpsSampleState = {
    frames: state.frames + 1,
    elapsedMs: state.elapsedMs + deltaMs,
    lowStreakMs: state.lowStreakMs,
    highStreakMs: state.highStreakMs,
  };

  if (next.elapsedMs < 500) {
    return { tier, state: next };
  }

  const fps = (next.frames / next.elapsedMs) * 1000;
  let lowStreakMs = next.lowStreakMs;
  let highStreakMs = next.highStreakMs;
  let nextTier = tier;

  if (fps < FPS_DOWNGRADE_THRESHOLD) {
    lowStreakMs += next.elapsedMs;
    highStreakMs = 0;
  } else if (fps > FPS_UPGRADE_THRESHOLD) {
    highStreakMs += next.elapsedMs;
    lowStreakMs = 0;
  } else {
    lowStreakMs = 0;
    highStreakMs = 0;
  }

  if (lowStreakMs >= 2000 && tier !== "low") {
    nextTier = nextLowerTier(tier);
    lowStreakMs = 0;
  } else if (highStreakMs >= 5000 && tier !== "high") {
    nextTier = nextHigherTier(tier);
    highStreakMs = 0;
  }

  return {
    tier: nextTier,
    state: { frames: 0, elapsedMs: 0, lowStreakMs, highStreakMs },
  };
}
