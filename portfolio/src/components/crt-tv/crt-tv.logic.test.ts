import { describe, expect, it } from "vite-plus/test";
import { inflateRect } from "../../lib/screen-projection";
import {
  clampTilt,
  CRT_GLASS_HEIGHT,
  CRT_GLASS_WIDTH,
  damp,
  resolveBezelSection,
} from "./crt-tv.logic";

describe("resolveBezelSection", () => {
  it("maps left and right bezels to adjacent channels", () => {
    expect(resolveBezelSection("home", "right")).toBe("projects");
    expect(resolveBezelSection("home", "left")).toBe("socials");
  });
});

describe("clampTilt", () => {
  it("limits tilt magnitude", () => {
    expect(clampTilt(1)).toBe(0.12);
    expect(clampTilt(-1)).toBe(-0.12);
    expect(clampTilt(0.05)).toBe(0.05);
  });
});

describe("damp", () => {
  it("moves current toward target", () => {
    const next = damp(0, 1, 10, 0.16);
    expect(next).toBeGreaterThan(0);
    expect(next).toBeLessThan(1);
  });
});

describe("glass opening", () => {
  it("keeps a landscape glass aspect for the CRT fascia", () => {
    expect(CRT_GLASS_WIDTH / CRT_GLASS_HEIGHT).toBeGreaterThan(1.3);
    expect(CRT_GLASS_WIDTH / CRT_GLASS_HEIGHT).toBeLessThan(1.7);
  });
});

describe("inflateRect", () => {
  it("grows a projected AABB around its center", () => {
    const next = inflateRect(100, 200, 400, 300, 1.02);
    expect(next.width).toBeCloseTo(408, 5);
    expect(next.height).toBeCloseTo(306, 5);
    expect(next.left).toBeCloseTo(96, 5);
    expect(next.top).toBeCloseTo(197, 5);
  });
});
