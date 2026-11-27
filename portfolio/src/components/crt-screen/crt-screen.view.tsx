import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { useCompactViewport } from "../../hooks/use-compact-viewport";

const crtScreen = tv({
  slots: {
    panel: [
      "relative flex h-full w-full flex-col overflow-hidden",
      "rounded-[0.35rem] border-0 bg-surface-elevated max-md:rounded-[1.6rem]",
      "shadow-[inset_0_0_32px_rgb(192_38_255/0.22)]",
      "crt-scanlines max-md:bg-none",
    ],
    content: "relative z-1 flex min-h-0 flex-1 flex-col",
    fx: "pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]",
    overlayRoot: [
      "pointer-events-none absolute inset-0 z-2 flex items-center justify-center",
      "px-3 py-2 lg:px-6 lg:py-4",
    ],
    overlayFrame: [
      "crt-scanlines pointer-events-auto relative flex w-full max-w-[48rem]",
      "flex-col overflow-hidden",
      "h-[min(70vh,34rem)] lg:h-[min(72vh,36rem)]",
      "rounded-[1.35rem] border border-border bg-surface-elevated/95",
      "shadow-neon-card",
    ],
  },
  variants: {
    poweredOn: {
      true: {},
      false: { panel: "opacity-0", overlayFrame: "opacity-0" },
    },
  },
});

const { panel, content, fx, overlayRoot, overlayFrame } = crtScreen();

type CrtScreenViewProps = {
  poweredOn: boolean;
  channelFlash: boolean;
  mode?: "panel" | "overlay";
  children: ReactNode;
};

export function CrtScreenView({
  poweredOn,
  channelFlash,
  mode = "panel",
  children,
}: CrtScreenViewProps) {
  const compact = useCompactViewport();
  const frameClass = mode === "overlay" ? overlayFrame({ poweredOn }) : panel({ poweredOn });
  const showTvFx = poweredOn && mode === "panel" && !compact;
  const showChannelFlash = channelFlash && !compact;

  const screen = (
    <div
      className={frameClass}
      style={poweredOn && !compact ? { animation: "crt-boot 0.55s ease-out both" } : undefined}
    >
      {showTvFx ? (
        <div className={fx()} aria-hidden="true">
          <div className="bad-tv-static absolute inset-0" />
          <div className="bad-tv-rgb absolute inset-0" />
        </div>
      ) : null}
      {showChannelFlash ? (
        <div
          className="channel-interference bad-tv-burst pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]"
          aria-hidden="true"
        >
          <div className="channel-interference-noise absolute inset-0" />
          <div className="channel-interference-bars absolute inset-0" />
          <div className="channel-interference-tear absolute inset-x-0" />
        </div>
      ) : null}
      <div className={content()}>{children}</div>
    </div>
  );

  if (mode === "overlay") {
    return <div className={overlayRoot()}>{screen}</div>;
  }

  return screen;
}
