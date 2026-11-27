import { describe, expect, it } from "vite-plus/test";
import { createFpsSampleState, sampleFps } from "./quality.logic";

describe("sampleFps", () => {
  it("downgrades after sustained low fps", () => {
    let state = createFpsSampleState();
    let tier: "high" | "medium" | "low" = "high";

    for (let i = 0; i < 5; i += 1) {
      const result = sampleFps(state, 500, tier);
      state = result.state;
      tier = result.tier;
    }

    expect(tier).toBe("medium");
  });

  it("upgrades after sustained high fps", () => {
    let state = createFpsSampleState();
    let tier: "high" | "medium" | "low" = "medium";

    for (let i = 0; i < 11; i += 1) {
      state = {
        frames: 59,
        elapsedMs: 490,
        lowStreakMs: 0,
        highStreakMs: state.highStreakMs,
      };
      const result = sampleFps(state, 10, tier);
      state = result.state;
      tier = result.tier;
    }

    expect(tier).toBe("high");
  });
});
