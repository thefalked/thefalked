export type ScreenProjection = {
  /** Canvas-relative left of the glass AABB in CSS px. */
  left: number;
  /** Canvas-relative top of the glass AABB in CSS px. */
  top: number;
  /** Glass AABB width in CSS px. */
  width: number;
  /** Glass AABB height in CSS px. */
  height: number;
  /** R3F canvas CSS size. Host must match this. */
  viewportWidth: number;
  viewportHeight: number;
  visible: boolean;
};

type Listener = (projection: ScreenProjection) => void;

const listeners = new Set<Listener>();

let latest: ScreenProjection = {
  left: 0,
  top: 0,
  width: 0,
  height: 0,
  viewportWidth: 0,
  viewportHeight: 0,
  visible: false,
};

export function publishScreenProjection(projection: ScreenProjection) {
  latest = projection;
  for (const listener of listeners) {
    listener(projection);
  }
}

export function subscribeScreenProjection(listener: Listener) {
  listeners.add(listener);
  listener(latest);
  return () => {
    listeners.delete(listener);
  };
}

/** Expand the projected glass AABB slightly so the terminal covers the lip. */
export function inflateRect(left: number, top: number, width: number, height: number, fill = 1.02) {
  const nextWidth = width * fill;
  const nextHeight = height * fill;
  return {
    left: left - (nextWidth - width) / 2,
    top: top - (nextHeight - height) / 2,
    width: nextWidth,
    height: nextHeight,
  };
}
