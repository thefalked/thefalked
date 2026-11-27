import { RootLayoutView } from "./root-layout.view";
import { useRootLayout } from "./use-root-layout";

export function RootLayout() {
  const { section, onNavigate, poweredOn, onTogglePower, channelFlash } = useRootLayout();

  return (
    <RootLayoutView
      section={section}
      poweredOn={poweredOn}
      channelFlash={channelFlash}
      onNavigate={onNavigate}
      onTogglePower={onTogglePower}
    />
  );
}
