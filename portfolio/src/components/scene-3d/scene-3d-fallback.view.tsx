import type { ReactNode } from "react";
import { tv } from "tailwind-variants";
import { CrtScreen } from "../crt-screen";

const fallbackScene = tv({
  slots: {
    root: [
      "absolute inset-0 z-0",
      "bg-[radial-gradient(ellipse_at_center,rgb(88_28_135/0.45),transparent_55%)]",
    ],
    power: [
      "pointer-events-auto absolute bottom-6 right-6 z-3 rounded-md border border-border",
      "bg-neon-soft px-3 py-2 text-terminal-sm text-neon-secondary",
      "hover:bg-neon-soft-hover hover:text-text-bright",
    ],
  },
});

const { root, power } = fallbackScene();

type Scene3DFallbackViewProps = {
  poweredOn: boolean;
  channelFlash: boolean;
  onTogglePower: () => void;
  screenContent: ReactNode;
};

export function Scene3DFallbackView({
  poweredOn,
  channelFlash,
  onTogglePower,
  screenContent,
}: Scene3DFallbackViewProps) {
  return (
    <div className={root()}>
      <CrtScreen poweredOn={poweredOn} channelFlash={channelFlash} mode="overlay">
        {screenContent}
      </CrtScreen>
      <button type="button" className={power()} onClick={onTogglePower}>
        {poweredOn ? "power off" : "power on"}
      </button>
    </div>
  );
}
