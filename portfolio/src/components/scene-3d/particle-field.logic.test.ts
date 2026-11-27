import { describe, expect, it } from "vite-plus/test";
import {
  advanceDust,
  advanceParticle,
  createDustBurst,
  createParticleSeeds,
} from "./particle-field.logic";

describe("createParticleSeeds", () => {
  it("creates the requested count", () => {
    expect(createParticleSeeds(12, () => 0.5)).toHaveLength(12);
  });
});

describe("advanceParticle", () => {
  it("wraps sparks that drift past the top", () => {
    const seed = {
      x: 0,
      y: 7.1,
      z: 0,
      vx: 0,
      vy: 0.2,
      vz: 0,
      rot: 0,
      spin: 0,
      length: 0.1,
      thickness: 0.01,
      mix: 0.5,
    };

    advanceParticle(seed, 0.016, () => 0.25);
    expect(seed.y).toBe(-7);
  });
});

describe("dust burst", () => {
  it("decays particle life over time", () => {
    const [particle] = createDustBurst(1, () => 0.5);
    expect(particle).toBeDefined();
    if (!particle) return;

    const lifeBefore = particle.life;
    advanceDust(particle, 0.2);
    expect(particle.life).toBeLessThan(lifeBefore);
  });
});
