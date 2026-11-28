import { useCallback, useEffect, useRef, useState } from "react";
import { useCompactViewport } from "../../hooks/use-compact-viewport";
import {
  getInitialQualityTier,
  MOBILE_QUALITY_CONFIG,
  QUALITY_CONFIG,
  type QualityTier,
} from "../../lib/quality";
import { isCompactViewport } from "../../lib/viewport";
import { createFpsSampleState, sampleFps } from "./quality.logic";

export function useSceneQuality() {
  const compact = useCompactViewport();
  const [tier, setTier] = useState<QualityTier>(() =>
    getInitialQualityTier({ compact: isCompactViewport() }),
  );
  const sampleRef = useRef(createFpsSampleState());
  const tierRef = useRef(tier);
  const compactRef = useRef(compact);
  tierRef.current = tier;
  compactRef.current = compact;

  useEffect(() => {
    const next = getInitialQualityTier({ compact });
    tierRef.current = next;
    setTier(next);
    sampleRef.current = createFpsSampleState();
  }, [compact]);

  // Reset FPS streaks on resize so a keyboard open/close does not thrash tiers.
  useEffect(() => {
    const onResize = () => {
      sampleRef.current = createFpsSampleState();
    };
    window.addEventListener("resize", onResize);
    window.visualViewport?.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.visualViewport?.removeEventListener("resize", onResize);
    };
  }, []);

  const onFrameDelta = useCallback((deltaSeconds: number) => {
    const result = sampleFps(sampleRef.current, deltaSeconds * 1000, tierRef.current);
    sampleRef.current = result.state;
    let nextTier = result.tier;
    // Compact viewports never climb into the desktop high budget.
    if (compactRef.current && nextTier === "high") nextTier = "medium";
    if (nextTier !== tierRef.current) {
      tierRef.current = nextTier;
      setTier(nextTier);
    }
  }, []);

  const table = compact ? MOBILE_QUALITY_CONFIG : QUALITY_CONFIG;

  return {
    tier,
    compact,
    config: table[tier],
    onFrameDelta,
  };
}
