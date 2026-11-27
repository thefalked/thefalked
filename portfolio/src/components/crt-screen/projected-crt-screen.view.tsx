import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { tv } from "tailwind-variants";
import { subscribeScreenProjection } from "../../lib/screen-projection";
import { CrtScreenView } from "./crt-screen.view";

const projected = tv({
  slots: {
    // Fixed on body so overflow:hidden ancestors cannot clip the overlay.
    host: "pointer-events-none fixed z-20",
    panel: "absolute overflow-hidden",
  },
});

const { host, panel } = projected();

type ProjectedCrtScreenViewProps = {
  poweredOn: boolean;
  channelFlash: boolean;
  children: ReactNode;
};

export function ProjectedCrtScreenView({
  poweredOn,
  channelFlash,
  children,
}: ProjectedCrtScreenViewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncHostToCanvas = () => {
      const hostEl = hostRef.current;
      if (!hostEl) return;
      const canvas = document.querySelector("canvas");
      if (!canvas) return;

      const canvasRect = canvas.getBoundingClientRect();
      hostEl.style.left = `${canvasRect.left}px`;
      hostEl.style.top = `${canvasRect.top}px`;
    };

    syncHostToCanvas();
    window.addEventListener("resize", syncHostToCanvas);
    window.addEventListener("scroll", syncHostToCanvas, true);

    const unsubscribe = subscribeScreenProjection((projection) => {
      const hostEl = hostRef.current;
      const panelEl = panelRef.current;
      if (!hostEl || !panelEl) return;

      syncHostToCanvas();
      hostEl.style.display = projection.visible ? "block" : "none";
      hostEl.style.pointerEvents = "none";
      if (projection.viewportWidth > 0 && projection.viewportHeight > 0) {
        hostEl.style.width = `${projection.viewportWidth}px`;
        hostEl.style.height = `${projection.viewportHeight}px`;
      }

      panelEl.style.left = `${projection.left}px`;
      panelEl.style.top = `${projection.top}px`;
      panelEl.style.width = `${projection.width}px`;
      panelEl.style.height = `${projection.height}px`;
      panelEl.style.pointerEvents = projection.visible && poweredOn ? "auto" : "none";
    });

    return () => {
      window.removeEventListener("resize", syncHostToCanvas);
      window.removeEventListener("scroll", syncHostToCanvas, true);
      unsubscribe();
    };
  }, [poweredOn]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div ref={hostRef} className={host()} style={{ display: "none" }}>
      <div ref={panelRef} className={panel()} style={{ pointerEvents: "auto" }}>
        <CrtScreenView poweredOn={poweredOn} channelFlash={channelFlash} mode="panel">
          {children}
        </CrtScreenView>
      </div>
    </div>,
    document.body,
  );
}
