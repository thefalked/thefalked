import { describe, expect, it } from "vite-plus/test";
import { COMPACT_VIEWPORT_QUERY, isCompactViewport } from "./viewport";

describe("isCompactViewport", () => {
  it("returns false when matchMedia is unavailable", () => {
    expect(isCompactViewport(undefined)).toBe(false);
  });

  it("reads the compact media query", () => {
    const media = (query: string) =>
      ({
        matches: query === COMPACT_VIEWPORT_QUERY,
        media: query,
        onchange: null,
        addEventListener() {},
        removeEventListener() {},
        addListener() {},
        removeListener() {},
        dispatchEvent() {
          return false;
        },
      }) as MediaQueryList;

    expect(isCompactViewport(media)).toBe(true);
  });
});
