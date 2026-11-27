import { lazy, Suspense, type ReactNode } from "react";
import type { Section } from "../../data/portfolio";
import { Scene3DFallbackView } from "./scene-3d-fallback.view";
import { shouldUseDomFallback } from "./scene-3d.logic";
import { useSceneQuality } from "./use-scene-quality";

const Scene3DCanvasView = lazy(async () => {
  const module = await import("./scene-3d-canvas.view");
  return { default: module.Scene3DCanvasView };
});

type Scene3DProps = {
  section: Section;
  poweredOn: boolean;
  channelFlash: boolean;
  onNavigate: (section: Section) => void;
  onTogglePower: () => void;
  /** Used only for the no-WebGL fallback path. */
  fallbackContent: ReactNode;
};

export function Scene3D({
  section,
  poweredOn,
  channelFlash,
  onNavigate,
  onTogglePower,
  fallbackContent,
}: Scene3DProps) {
  const { config, compact, onFrameDelta } = useSceneQuality();
  const useFallback = shouldUseDomFallback();

  if (useFallback) {
    return (
      <Scene3DFallbackView
        poweredOn={poweredOn}
        channelFlash={channelFlash}
        onTogglePower={onTogglePower}
        screenContent={fallbackContent}
      />
    );
  }

  return (
    <Suspense fallback={<div className="absolute inset-0 z-0 bg-surface" aria-hidden="true" />}>
      <Scene3DCanvasView
        section={section}
        poweredOn={poweredOn}
        compact={compact}
        config={config}
        onNavigate={onNavigate}
        onTogglePower={onTogglePower}
        onFrameDelta={onFrameDelta}
      />
    </Suspense>
  );
}
