import type { ReactNode } from "react";
import { CrtScreenView } from "./crt-screen.view";
import { ProjectedCrtScreenView } from "./projected-crt-screen.view";

type CrtScreenProps = {
  poweredOn: boolean;
  channelFlash: boolean;
  mode?: "panel" | "overlay";
  children: ReactNode;
};

export function CrtScreen({ poweredOn, channelFlash, mode = "panel", children }: CrtScreenProps) {
  return (
    <CrtScreenView poweredOn={poweredOn} channelFlash={channelFlash} mode={mode}>
      {children}
    </CrtScreenView>
  );
}

type ProjectedCrtScreenProps = {
  poweredOn: boolean;
  channelFlash: boolean;
  children: ReactNode;
};

export function ProjectedCrtScreen({ poweredOn, channelFlash, children }: ProjectedCrtScreenProps) {
  return (
    <ProjectedCrtScreenView poweredOn={poweredOn} channelFlash={channelFlash}>
      {children}
    </ProjectedCrtScreenView>
  );
}
