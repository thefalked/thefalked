import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { Section } from "../../data/portfolio";
import { useViewportFitScale } from "../../hooks/use-viewport-fit-scale";
import { getAdjacentSection } from "../../lib/navigation";
import {
  clampTilt,
  CRT_GLASS_HEIGHT,
  CRT_GLASS_WIDTH,
  CRT_GLASS_Y,
  CRT_GLASS_Z,
  CRT_SHELL_HEIGHT,
  CRT_SHELL_WIDTH,
  damp,
} from "./crt-tv.logic";
import { CrtTvModelView } from "./crt-tv-model.view";
import { ScreenTrackerView } from "./screen-tracker.view";

type CrtTvViewProps = {
  section: Section;
  poweredOn: boolean;
  tiltEnabled: boolean;
  onNavigate: (section: Section) => void;
  onTogglePower: () => void;
};

export function CrtTvView({
  section,
  poweredOn,
  tiltEnabled,
  onNavigate,
  onTogglePower,
}: CrtTvViewProps) {
  const groupRef = useRef<Group>(null);
  const targetTilt = useRef({ x: 0, y: 0 });
  const currentTilt = useRef({ x: 0, y: 0 });
  const insetsRef = useViewportFitScale({
    groupRef,
    mode: "crt",
    modelWidth: CRT_SHELL_WIDTH,
    modelHeight: CRT_SHELL_HEIGHT,
    // Fascia sits forward of the group origin, so fit against that face.
    modelFrontZ: CRT_GLASS_Z,
    align: "center",
    margin: 0.93,
  });

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (tiltEnabled) {
      targetTilt.current.x = clampTilt(state.pointer.y * 0.02, 0.02);
      targetTilt.current.y = clampTilt(state.pointer.x * 0.03, 0.03);
    } else {
      targetTilt.current.x = 0;
      targetTilt.current.y = 0;
    }

    currentTilt.current.x = damp(currentTilt.current.x, targetTilt.current.x, 6, delta);
    currentTilt.current.y = damp(currentTilt.current.y, targetTilt.current.y, 6, delta);
    group.rotation.x = currentTilt.current.x;
    group.rotation.y = currentTilt.current.y;
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <CrtTvModelView
        lit={poweredOn}
        onTogglePower={onTogglePower}
        onChannelStep={(direction) => {
          if (!poweredOn) return;
          onNavigate(getAdjacentSection(section, direction));
        }}
      />

      <group position={[0, CRT_GLASS_Y, CRT_GLASS_Z]}>
        <mesh frustumCulled={false}>
          <planeGeometry args={[CRT_GLASS_WIDTH, CRT_GLASS_HEIGHT]} />
          <meshBasicMaterial color="#050208" depthWrite={false} toneMapped={false} />
        </mesh>
        <ScreenTrackerView
          glassWidth={CRT_GLASS_WIDTH}
          glassHeight={CRT_GLASS_HEIGHT}
          fill={1.0}
          chromeMode="crt"
          insetsRef={insetsRef}
        />
      </group>
    </group>
  );
}
