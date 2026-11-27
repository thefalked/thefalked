export function shouldUseDomFallback() {
  if (typeof window === "undefined") return true;
  if (import.meta.env.MODE === "test") return true;

  try {
    const canvas = document.createElement("canvas");
    return !canvas.getContext("webgl") && !canvas.getContext("webgl2");
  } catch {
    return true;
  }
}
