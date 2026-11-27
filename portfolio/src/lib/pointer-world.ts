type Listener = (x: number, y: number) => void;

const listeners = new Set<Listener>();
// Start off-screen so the rain has no void until the pointer moves.
let latest = { x: 10, y: 10 };
let attached = false;

function publish(nx: number, ny: number) {
  latest = { x: nx, y: ny };
  for (const listener of listeners) {
    listener(nx, ny);
  }
}

function onMove(event: PointerEvent) {
  const canvas = (typeof document !== "undefined" && document.querySelector("canvas")) || null;
  const rect = canvas?.getBoundingClientRect();
  const width = rect?.width || window.innerWidth;
  const height = rect?.height || window.innerHeight;
  const left = rect?.left || 0;
  const top = rect?.top || 0;
  if (width <= 0 || height <= 0) return;
  const nx = ((event.clientX - left) / width) * 2 - 1;
  const ny = -(((event.clientY - top) / height) * 2 - 1);
  publish(nx, ny);
}

function ensureAttached() {
  if (attached || typeof window === "undefined") return;
  attached = true;
  // Capture so moves over the terminal overlay still update the rain.
  window.addEventListener("pointermove", onMove, { passive: true, capture: true });
}

export function getPointerNdc() {
  return latest;
}

export function subscribePointerNdc(listener: Listener) {
  ensureAttached();
  listeners.add(listener);
  listener(latest.x, latest.y);
  return () => {
    listeners.delete(listener);
  };
}
