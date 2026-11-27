export type FitInsets = {
  top: number;
  right: number;
  bottom: number;
  left: number;
};

export type ChromeMode = "phone" | "crt";

const CRT_SIDE_PAD = 28;
const PHONE_PAD = 16;

/** Pixel insets that keep the model clear of floating header/footer chrome. */
export function resolveChromeInsets(
  viewportWidth: number,
  viewportHeight: number,
  mode: ChromeMode,
): FitInsets {
  if (mode === "phone") {
    return {
      top: clamp(viewportHeight * 0.145, 96, 148),
      bottom: clamp(viewportHeight * 0.125, 88, 128),
      left: clamp(viewportWidth * 0.055, 16, 32),
      right: clamp(viewportWidth * 0.055, 16, 32),
    };
  }

  return {
    top: clamp(viewportHeight * 0.12, 88, 160),
    bottom: clamp(viewportHeight * 0.1, 72, 140),
    left: clamp(viewportWidth * 0.035, CRT_SIDE_PAD, 72),
    right: clamp(viewportWidth * 0.035, CRT_SIDE_PAD, 72),
  };
}

/**
 * Prefer live header/footer boxes when available.
 * CRT bottom inset is footer height + 16px so the TV can sit just above it.
 */
export function measureChromeInsets(
  viewportWidth: number,
  viewportHeight: number,
  mode: ChromeMode,
  doc: Document | null = typeof document !== "undefined" ? document : null,
): FitInsets {
  const fallback = resolveChromeInsets(viewportWidth, viewportHeight, mode);
  if (!doc) return fallback;

  const header = doc.querySelector("header");
  const footer = doc.querySelector("footer");
  const headerBottom = header?.getBoundingClientRect().bottom ?? fallback.top;
  const footerHeight = footer?.getBoundingClientRect().height ?? fallback.bottom - PHONE_PAD;

  if (mode === "phone") {
    return {
      top: Math.max(fallback.top, headerBottom + 8),
      bottom: Math.max(fallback.bottom, footerHeight + PHONE_PAD),
      left: fallback.left,
      right: fallback.right,
    };
  }

  return {
    top: Math.max(72, headerBottom + 8),
    // Keep the full CRT (including pedestal) clear of the footer.
    bottom: Math.max(64, footerHeight + 16),
    left: fallback.left,
    right: fallback.right,
  };
}

type ComputeViewportFitScaleArgs = {
  fovDeg: number;
  /** Camera distance to the group origin (before front-face offset). */
  distance: number;
  viewportWidth: number;
  viewportHeight: number;
  modelWidth: number;
  modelHeight: number;
  insets: FitInsets;
  margin?: number;
  /**
   * Local +Z of the model face closest to the camera.
   * Perspective-corrects scale so a deep CRT does not overflow chrome.
   */
  modelFrontZ?: number;
};

/**
 * Scale a world-space model so its AABB fits the safe viewport band
 * at the given camera distance.
 */
export function computeViewportFitScale({
  fovDeg,
  distance,
  viewportWidth,
  viewportHeight,
  modelWidth,
  modelHeight,
  insets,
  margin = 0.9,
  modelFrontZ = 0,
}: ComputeViewportFitScaleArgs) {
  if (
    distance <= 0 ||
    viewportWidth <= 0 ||
    viewportHeight <= 0 ||
    modelWidth <= 0 ||
    modelHeight <= 0
  ) {
    return 1;
  }

  const safeWidth = Math.max(1, viewportWidth - insets.left - insets.right);
  const safeHeight = Math.max(1, viewportHeight - insets.top - insets.bottom);
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  const aspect = viewportWidth / viewportHeight;
  const widthRatio = safeWidth / viewportWidth;
  const heightRatio = safeHeight / viewportHeight;

  const fitAxis = (modelSize: number, safeRatio: number, worldPerDistance: number) => {
    const k = margin * 2 * tanHalf * worldPerDistance * safeRatio;
    if (k <= 0) return 1;
    const front = Math.max(0, modelFrontZ);
    return (k * distance) / (modelSize + k * front);
  };

  const scale = Math.min(
    fitAxis(modelWidth, widthRatio, aspect),
    fitAxis(modelHeight, heightRatio, 1),
  );

  if (!Number.isFinite(scale) || scale <= 0) return 1;
  return scale;
}

type ComputeBottomAlignedYArgs = {
  fovDeg: number;
  cameraY: number;
  /** Camera Z minus group origin Z (unscaled). */
  distance: number;
  scale: number;
  modelFrontZ: number;
  /** Local Y of the model bottom at scale 1. */
  modelBottomLocal: number;
  viewportHeight: number;
  bottomInset: number;
};

/** World Y for the group so the model bottom sits on the safe-bottom line. */
export function computeBottomAlignedY({
  fovDeg,
  cameraY,
  distance,
  scale,
  modelFrontZ,
  modelBottomLocal,
  viewportHeight,
  bottomInset,
}: ComputeBottomAlignedYArgs) {
  const depth = Math.max(0.2, distance - Math.max(0, modelFrontZ) * scale);
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  const safeBottomFromTop = viewportHeight - bottomInset;
  const ndcY = 1 - (2 * safeBottomFromTop) / viewportHeight;
  const targetWorldY = cameraY + ndcY * tanHalf * depth;
  return targetWorldY - modelBottomLocal * scale;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
