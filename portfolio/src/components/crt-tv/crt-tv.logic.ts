import type { Section } from "../../data/portfolio";
import { getAdjacentSection } from "../../lib/navigation";

/**
 * Local-space glass opening. Shared by the CRT mesh and the screen tracker.
 * Sized to fill the fascia opening above the knobs.
 */
export const CRT_GLASS_WIDTH = 3.15;
/** Taller glass now that the antennas take less vertical room. */
export const CRT_GLASS_HEIGHT = 2.42;
export const CRT_GLASS_Y = 0.3;
export const CRT_GLASS_Z = 1.27;

/** Outer cabinet bounds for viewport fit (body + pedestal, antennas ignored). */
export const CRT_SHELL_WIDTH = 3.95;
export const CRT_SHELL_HEIGHT = 3.65;

export function resolveBezelSection(current: Section, side: "left" | "right"): Section {
  return getAdjacentSection(current, side === "left" ? "prev" : "next");
}

export function clampTilt(value: number, max = 0.12) {
  return Math.max(-max, Math.min(max, value));
}

export function damp(current: number, target: number, lambda: number, delta: number) {
  return current + (target - current) * (1 - Math.exp(-lambda * delta));
}
