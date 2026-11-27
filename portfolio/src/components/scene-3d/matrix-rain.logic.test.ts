import { describe, expect, it } from "vite-plus/test";
import { advanceMatrixGlyph, createMatrixGlyphs, MATRIX_GLYPHS } from "./matrix-rain.logic";

describe("createMatrixGlyphs", () => {
  it("creates falling glyphs across columns", () => {
    const glyphs = createMatrixGlyphs(24, () => 0.5);
    expect(glyphs).toHaveLength(24);
    expect(glyphs[0]?.glyphIndex).toBeGreaterThanOrEqual(0);
    expect(glyphs[0]?.glyphIndex).toBeLessThan(MATRIX_GLYPHS.length);
    expect(glyphs[0]?.baseX).toBeDefined();
  });
});

describe("advanceMatrixGlyph", () => {
  it("falls downward and wraps at the bottom", () => {
    const [glyph] = createMatrixGlyphs(1, () => 0.5);
    expect(glyph).toBeDefined();
    if (!glyph) return;

    glyph.y = -8.6;
    advanceMatrixGlyph(glyph, 0.016, { x: 0, y: 0 }, () => 0.5);
    expect(glyph.y).toBe(8.5);
  });

  it("is pushed away from the cursor", () => {
    const [glyph] = createMatrixGlyphs(1, () => 0.5);
    expect(glyph).toBeDefined();
    if (!glyph) return;

    glyph.x = 0.2;
    glyph.y = 0;
    glyph.baseX = 0.2;
    const beforeX = glyph.x;
    advanceMatrixGlyph(glyph, 0.05, { x: 0, y: 0 }, () => 0.1);
    expect(Math.abs(glyph.x)).toBeGreaterThan(Math.abs(beforeX));
  });

  it("ignores the cursor outside the repulsion radius", () => {
    const [glyph] = createMatrixGlyphs(1, () => 0.5);
    expect(glyph).toBeDefined();
    if (!glyph) return;

    glyph.x = 2;
    glyph.y = 0;
    glyph.baseX = 2;
    advanceMatrixGlyph(glyph, 0.05, { x: 0, y: 0 }, () => 0.1);
    expect(glyph.x).toBeCloseTo(2, 5);
  });
});
