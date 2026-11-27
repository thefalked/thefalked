type DustListener = () => void;

const dustListeners = new Set<DustListener>();

export function emitCommandDust() {
  for (const listener of dustListeners) {
    listener();
  }
}

export function subscribeCommandDust(listener: DustListener) {
  dustListeners.add(listener);
  return () => {
    dustListeners.delete(listener);
  };
}
