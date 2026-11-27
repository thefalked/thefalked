import { ProjectedCrtScreen } from "../crt-screen";
import { Footer } from "../footer";
import { Header } from "../header";
import { Scene3D } from "../scene-3d";
import { shouldUseDomFallback } from "../scene-3d/scene-3d.logic";
import { Terminal } from "../terminal";
import type { Section } from "../../data/portfolio";
import { tv } from "tailwind-variants";

const rootLayout = tv({
  slots: {
    root: "relative h-dvh max-h-dvh overflow-hidden",
    // Full-bleed scene so matrix rain covers the whole viewport.
    stage: "absolute inset-0 z-0",
    chrome: "pointer-events-none relative z-10 flex h-full min-h-0 flex-col",
    headerSlot: "shrink-0",
    main: "min-h-0 flex-1",
    footerSlot: "shrink-0",
  },
});

const { root, stage, chrome, headerSlot, main, footerSlot } = rootLayout();

type RootLayoutViewProps = {
  section: Section;
  poweredOn: boolean;
  channelFlash: boolean;
  onNavigate: (section: Section) => void;
  onTogglePower: () => void;
};

export function RootLayoutView({
  section,
  poweredOn,
  channelFlash,
  onNavigate,
  onTogglePower,
}: RootLayoutViewProps) {
  const useFallback = shouldUseDomFallback();
  const terminal = <Terminal section={section} onNavigate={onNavigate} />;

  return (
    <div className={root()}>
      <div className={stage()}>
        <Scene3D
          section={section}
          poweredOn={poweredOn}
          channelFlash={channelFlash}
          onNavigate={onNavigate}
          onTogglePower={onTogglePower}
          fallbackContent={useFallback ? terminal : null}
        />
        {useFallback ? null : (
          <ProjectedCrtScreen poweredOn={poweredOn} channelFlash={channelFlash}>
            {terminal}
          </ProjectedCrtScreen>
        )}
      </div>

      <div className={chrome()}>
        <div className={headerSlot()}>
          <Header />
        </div>
        <div className={main()} aria-hidden="true" />
        <div className={footerSlot()}>
          <Footer />
        </div>
      </div>
    </div>
  );
}
