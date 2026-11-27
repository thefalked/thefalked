import { useFrame, useThree } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import { PerspectiveCamera, type Group } from "three";
import {
  computeBottomAlignedY,
  computeViewportFitScale,
  measureChromeInsets,
  type ChromeMode,
  type FitInsets,
} from "../lib/viewport-fit-scale";

type UseViewportFitScaleArgs = {
  groupRef: RefObject<Group | null>;
  mode: ChromeMode;
  modelWidth: number;
  modelHeight: number;
  margin?: number;
  /** Local +Z of the face closest to the camera (CRT fascia / phone front). */
  modelFrontZ?: number;
  /**
   * Local Y of the model bottom at scale 1.
   * When set with `align: "bottom"`, the group Y is pinned to the safe bottom.
   */
  modelBottomLocal?: number;
  align?: "center" | "bottom";
};

/**
 * Keeps a device shell scaled to the live viewport, inside chrome safe insets.
 */
export function useViewportFitScale({
  groupRef,
  mode,
  modelWidth,
  modelHeight,
  margin = 0.9,
  modelFrontZ = 0,
  modelBottomLocal = -modelHeight / 2,
  align = "center",
}: UseViewportFitScaleArgs) {
  const { camera, size } = useThree();
  const insetsRef = useRef<FitInsets>(measureChromeInsets(size.width, size.height, mode));

  useFrame(() => {
    const group = groupRef.current;
    if (!group || !(camera instanceof PerspectiveCamera)) return;

    const insets = measureChromeInsets(size.width, size.height, mode);
    insetsRef.current = insets;

    const distance = Math.abs(camera.position.z - group.position.z);
    const nextScale = computeViewportFitScale({
      fovDeg: camera.fov,
      distance,
      viewportWidth: size.width,
      viewportHeight: size.height,
      modelWidth,
      modelHeight,
      insets,
      margin,
      modelFrontZ,
    });

    if (Math.abs(group.scale.x - nextScale) > 0.0005) {
      group.scale.setScalar(nextScale);
    }

    if (align === "bottom") {
      const alignInset = insets.bottom + 16;
      const nextY = computeBottomAlignedY({
        fovDeg: camera.fov,
        cameraY: camera.position.y,
        distance,
        scale: nextScale,
        modelFrontZ,
        modelBottomLocal,
        viewportHeight: size.height,
        bottomInset: alignInset,
      });
      if (Math.abs(group.position.y - nextY) > 0.001) {
        group.position.y = nextY;
      }
    } else if (Math.abs(group.position.y - camera.position.y) > 0.001) {
      // Center in the viewport (same eye height as the camera).
      group.position.y = camera.position.y;
    }
  });

  return insetsRef;
}
