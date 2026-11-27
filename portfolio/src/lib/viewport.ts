export const COMPACT_VIEWPORT_QUERY = "(max-width: 768px)";

export function isCompactViewport(
  media: ((query: string) => MediaQueryList) | undefined = typeof window !== "undefined" &&
  typeof window.matchMedia === "function"
    ? window.matchMedia.bind(window)
    : undefined,
) {
  if (!media) return false;
  try {
    return media(COMPACT_VIEWPORT_QUERY).matches;
  } catch {
    return false;
  }
}
