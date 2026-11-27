import { useRef } from "react";
import type { Group } from "three";
import type { Section } from "../../data/portfolio";
import { useViewportFitScale } from "../../hooks/use-viewport-fit-scale";
import { ScreenTrackerView } from "../crt-tv/screen-tracker.view";
import { PhoneShellModelView } from "./phone-shell-model.view";
import {
  PHONE_BODY_HEIGHT,
  PHONE_BODY_WIDTH,
  PHONE_GLASS_HEIGHT,
  PHONE_GLASS_WIDTH,
  PHONE_GLASS_Y,
  PHONE_GLASS_Z,
} from "./phone-shell.logic";

type PhoneShellViewProps = {
  section: Section;
  poweredOn: boolean;
  onTogglePower: () => void;
};

export function PhoneShellView({ poweredOn, onTogglePower }: PhoneShellViewProps) {
  const groupRef = useRef<Group>(null);
  const insetsRef = useViewportFitScale({
    groupRef,
    mode: "phone",
    modelWidth: PHONE_BODY_WIDTH,
    modelHeight: PHONE_BODY_HEIGHT,
    modelFrontZ: PHONE_GLASS_Z,
    margin: 0.88,
  });

  return (
    <group ref={groupRef} position={[0, -0.02, 0.12]}>
      <PhoneShellModelView lit={poweredOn} onTogglePower={onTogglePower} />

      <group position={[0, PHONE_GLASS_Y, PHONE_GLASS_Z]}>
        <mesh frustumCulled={false}>
          <planeGeometry args={[PHONE_GLASS_WIDTH, PHONE_GLASS_HEIGHT]} />
          <meshBasicMaterial color="#050208" depthWrite={false} toneMapped={false} />
        </mesh>
        <ScreenTrackerView
          glassWidth={PHONE_GLASS_WIDTH}
          glassHeight={PHONE_GLASS_HEIGHT}
          fill={1.0}
          chromeMode="phone"
          insetsRef={insetsRef}
        />
      </group>
    </group>
  );
}
