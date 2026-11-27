import { describe, expect, it } from "vite-plus/test";
import {
  getInitialQualityTier,
  MOBILE_QUALITY_CONFIG,
  nextHigherTier,
  nextLowerTier,
  QUALITY_CONFIG,
} from "./quality";

describe("QUALITY_CONFIG", () => {
  it("defines descending particle budgets", () => {
    expect(QUALITY_CONFIG.high.particles).toBeGreaterThan(QUALITY_CONFIG.medium.particles);
    expect(QUALITY_CONFIG.medium.particles).toBeGreaterThan(QUALITY_CONFIG.low.particles);
  });

  it("keeps mobile budgets below desktop low", () => {
    expect(MOBILE_QUALITY_CONFIG.high.particles).toBeLessThan(QUALITY_CONFIG.low.particles);
    expect(MOBILE_QUALITY_CONFIG.medium.particles).toBeLessThan(
      MOBILE_QUALITY_CONFIG.high.particles,
    );
    expect(MOBILE_QUALITY_CONFIG.low.particles).toBeLessThan(
      MOBILE_QUALITY_CONFIG.medium.particles,
    );
  });
});

describe("getInitialQualityTier", () => {
  it("forces low when reduced motion is preferred", () => {
    expect(getInitialQualityTier({ reducedMotion: true })).toBe("low");
  });

  it("starts compact viewports on the medium mobile budget", () => {
    expect(
      getInitialQualityTier({ reducedMotion: false, compact: true, cores: 8, deviceMemory: 8 }),
    ).toBe("medium");
  });

  it("uses medium on constrained devices", () => {
    expect(getInitialQualityTier({ reducedMotion: false, cores: 4, deviceMemory: 4 })).toBe(
      "medium",
    );
  });

  it("uses high on capable devices", () => {
    expect(getInitialQualityTier({ reducedMotion: false, cores: 8, deviceMemory: 8 })).toBe("high");
  });
});

describe("tier helpers", () => {
  it("steps quality up and down", () => {
    expect(nextLowerTier("high")).toBe("medium");
    expect(nextLowerTier("medium")).toBe("low");
    expect(nextLowerTier("low")).toBe("low");
    expect(nextHigherTier("low")).toBe("medium");
    expect(nextHigherTier("medium")).toBe("high");
    expect(nextHigherTier("high")).toBe("high");
  });
});
