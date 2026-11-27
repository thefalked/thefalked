import { useEffect, useState } from "react";
import { COMPACT_VIEWPORT_QUERY, isCompactViewport } from "../lib/viewport";

export function useCompactViewport() {
  const [compact, setCompact] = useState(() => isCompactViewport());

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const query = window.matchMedia(COMPACT_VIEWPORT_QUERY);
    const onChange = () => setCompact(query.matches);
    onChange();
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return compact;
}
