export type QualityTier = "high" | "medium" | "low";

export type QualityConfig = {
  particles: number;
  pixelRatio: number;
  tilt: boolean;
  dust: boolean;
  dprCap: number;
};

export const QUALITY_CONFIG: Record<QualityTier, QualityConfig> = {
  high: { particles: 4200, pixelRatio: 1.5, tilt: true, dust: true, dprCap: 1.5 },
  medium: { particles: 2800, pixelRatio: 1.25, tilt: true, dust: true, dprCap: 1.25 },
  low: { particles: 1600, pixelRatio: 1, tilt: false, dust: false, dprCap: 1 },
};

/** Mobile budgets stay below desktop, but high enough for readable rain. */
export const MOBILE_QUALITY_CONFIG: Record<QualityTier, QualityConfig> = {
  high: { particles: 1200, pixelRatio: 1, tilt: false, dust: false, dprCap: 1 },
  medium: { particles: 900, pixelRatio: 1, tilt: false, dust: false, dprCap: 1 },
  low: { particles: 650, pixelRatio: 1, tilt: false, dust: false, dprCap: 1 },
};

export function prefersReducedMotion(
  media: ((query: string) => MediaQueryList) | undefined = typeof window !== "undefined" &&
  typeof window.matchMedia === "function"
    ? window.matchMedia.bind(window)
    : undefined,
) {
  if (!media) return false;
  try {
    return media("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

export function getInitialQualityTier(options?: {
  reducedMotion?: boolean;
  compact?: boolean;
  cores?: number;
  deviceMemory?: number;
}): QualityTier {
  if (options?.reducedMotion ?? (typeof window !== "undefined" && prefersReducedMotion())) {
    return "low";
  }

  if (options?.compact) {
    return "medium";
  }

  const cores = options?.cores ?? navigator.hardwareConcurrency ?? 4;
  const memory =
    options?.deviceMemory ?? (navigator as Navigator & { deviceMemory?: number }).deviceMemory;

  if (cores <= 4 || (memory !== undefined && memory <= 4)) {
    return "medium";
  }

  return "high";
}

/** Drop a tier when average FPS stays below this. */
export const FPS_DOWNGRADE_THRESHOLD = 48;
/** Raise a tier when average FPS stays above this. */
export const FPS_UPGRADE_THRESHOLD = 100;

export function nextLowerTier(tier: QualityTier): QualityTier {
  if (tier === "high") return "medium";
  return "low";
}

export function nextHigherTier(tier: QualityTier): QualityTier {
  if (tier === "low") return "medium";
  return "high";
}
