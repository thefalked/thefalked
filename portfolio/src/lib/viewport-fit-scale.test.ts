import { describe, expect, it } from "vite-plus/test";
import {
  computeBottomAlignedY,
  computeViewportFitScale,
  measureChromeInsets,
  resolveChromeInsets,
} from "./viewport-fit-scale";

describe("resolveChromeInsets", () => {
  it("grows with viewport size inside clamp bounds", () => {
    const small = resolveChromeInsets(360, 640, "phone");
    const large = resolveChromeInsets(430, 932, "phone");
    expect(large.top).toBeGreaterThanOrEqual(small.top);
    expect(small.top).toBeGreaterThanOrEqual(96);
    expect(large.top).toBeLessThanOrEqual(148);
  });
});

describe("computeViewportFitScale", () => {
  it("shrinks when the safe band is smaller", () => {
    const base = {
      fovDeg: 38,
      distance: 6,
      viewportWidth: 390,
      viewportHeight: 844,
      modelWidth: 1.56,
      modelHeight: 2.98,
      insets: resolveChromeInsets(390, 844, "phone"),
      margin: 0.9,
    };

    const roomy = computeViewportFitScale(base);
    const tight = computeViewportFitScale({
      ...base,
      insets: { top: 200, right: 40, bottom: 200, left: 40 },
    });

    expect(roomy).toBeGreaterThan(0);
    expect(tight).toBeLessThan(roomy);
  });

  it("scales up for a wider/taller viewport", () => {
    const insets = { top: 100, right: 24, bottom: 100, left: 24 };
    const phone = {
      fovDeg: 38,
      distance: 6,
      modelWidth: 1.56,
      modelHeight: 2.98,
      insets,
      margin: 0.9,
    };

    const narrow = computeViewportFitScale({
      ...phone,
      viewportWidth: 360,
      viewportHeight: 640,
    });
    const wide = computeViewportFitScale({
      ...phone,
      viewportWidth: 430,
      viewportHeight: 932,
    });

    expect(wide).toBeGreaterThan(narrow);
  });

  it("shrinks more when the model face sits closer to the camera", () => {
    const base = {
      fovDeg: 38,
      distance: 5.8,
      viewportWidth: 1280,
      viewportHeight: 720,
      modelWidth: 3.95,
      modelHeight: 3.2,
      insets: resolveChromeInsets(1280, 720, "crt"),
      margin: 0.86,
    };

    const flat = computeViewportFitScale(base);
    const deep = computeViewportFitScale({ ...base, modelFrontZ: 1.27 });
    expect(deep).toBeLessThan(flat);
  });

  it("reserves taller chrome insets for the CRT than the phone floor", () => {
    const crt = resolveChromeInsets(1440, 900, "crt");
    expect(crt.top).toBeGreaterThanOrEqual(88);
    expect(crt.bottom).toBeGreaterThanOrEqual(72);
  });
});

describe("measureChromeInsets", () => {
  it("uses footer height plus 16px for the CRT bottom inset", () => {
    const header = { getBoundingClientRect: () => ({ bottom: 80 }) };
    const footer = { getBoundingClientRect: () => ({ height: 64 }) };
    const doc = {
      querySelector(selector: string) {
        if (selector === "header") return header;
        if (selector === "footer") return footer;
        return null;
      },
    } as unknown as Document;

    const insets = measureChromeInsets(1280, 720, "crt", doc);
    expect(insets.bottom).toBe(80);
    expect(insets.top).toBe(88);
  });
});

describe("computeBottomAlignedY", () => {
  it("lowers the group when the safe bottom moves down", () => {
    const base = {
      fovDeg: 38,
      cameraY: 0,
      distance: 5.8,
      scale: 0.7,
      modelFrontZ: 1.27,
      modelBottomLocal: -1.84,
      viewportHeight: 720,
    };
    const higher = computeBottomAlignedY({ ...base, bottomInset: 120 });
    const lower = computeBottomAlignedY({ ...base, bottomInset: 64 });
    expect(lower).toBeLessThan(higher);
  });
});
