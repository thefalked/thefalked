import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, type RefObject } from "react";
import { Vector3, type Group } from "three";
import { inflateRect, publishScreenProjection } from "../../lib/screen-projection";
import { resolveChromeInsets, type ChromeMode, type FitInsets } from "../../lib/viewport-fit-scale";
import { CRT_GLASS_HEIGHT, CRT_GLASS_WIDTH } from "./crt-tv.logic";

type ScreenTrackerViewProps = {
  glassWidth?: number;
  glassHeight?: number;
  /** Extra scale on the projected AABB so the terminal covers the glass lip. */
  fill?: number;
  /** Match shell fit scaling so the DOM panel stays inside chrome. */
  chromeMode?: ChromeMode;
  /** Optional live insets from the fit-scale hook. */
  insetsRef?: RefObject<FitInsets>;
};

const corner = new Vector3();
const corners = [
  new Vector3(-0.5, 0.5, 0),
  new Vector3(0.5, 0.5, 0),
  new Vector3(0.5, -0.5, 0),
  new Vector3(-0.5, -0.5, 0),
];

function fitRectInBounds(
  rect: { left: number; top: number; width: number; height: number },
  bounds: { left: number; top: number; width: number; height: number },
) {
  if (bounds.width <= 1 || bounds.height <= 1) return rect;

  let { left, top, width, height } = rect;
  const scale = Math.min(1, bounds.width / width, bounds.height / height);
  width *= scale;
  height *= scale;

  const cx = left + rect.width / 2;
  const cy = top + rect.height / 2;
  left = cx - width / 2;
  top = cy - height / 2;

  left = Math.min(Math.max(left, bounds.left), bounds.left + bounds.width - width);
  top = Math.min(Math.max(top, bounds.top), bounds.top + bounds.height - height);

  return { left, top, width, height };
}

/**
 * Projects the glass plane corners into canvas CSS pixels each frame.
 * The DOM terminal then fills that AABB so it stays locked at every size.
 */
export function ScreenTrackerView({
  glassWidth = CRT_GLASS_WIDTH,
  glassHeight = CRT_GLASS_HEIGHT,
  fill = 1.02,
  chromeMode,
  insetsRef,
}: ScreenTrackerViewProps) {
  const groupRef = useRef<Group>(null);
  const { camera, size, gl } = useThree();

  useLayoutEffect(() => {
    return () => {
      publishScreenProjection({
        left: 0,
        top: 0,
        width: 0,
        height: 0,
        viewportWidth: 0,
        viewportHeight: 0,
        visible: false,
      });
    };
  }, []);

  useFrame(() => {
    const group = groupRef.current;
    if (!group) return;

    camera.updateMatrixWorld();
    group.updateWorldMatrix(true, false);

    const canvas = gl.domElement;
    const viewportWidth = canvas.clientWidth || size.width;
    const viewportHeight = canvas.clientHeight || size.height;

    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;

    for (const local of corners) {
      corner.set(local.x * glassWidth, local.y * glassHeight, 0);
      group.localToWorld(corner);
      corner.project(camera);
      const x = (corner.x * 0.5 + 0.5) * viewportWidth;
      const y = (-corner.y * 0.5 + 0.5) * viewportHeight;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }

    let rect = inflateRect(minX, minY, maxX - minX, maxY - minY, fill);

    const insets =
      insetsRef?.current ??
      (chromeMode ? resolveChromeInsets(viewportWidth, viewportHeight, chromeMode) : null);

    if (insets) {
      const bounds = {
        left: insets.left,
        top: insets.top,
        width: Math.max(0, viewportWidth - insets.left - insets.right),
        height: Math.max(0, viewportHeight - insets.top - insets.bottom),
      };
      rect = fitRectInBounds(rect, bounds);
    } else {
      rect = {
        left: Math.max(0, Math.min(rect.left, viewportWidth - rect.width)),
        top: Math.max(0, Math.min(rect.top, viewportHeight - rect.height)),
        width: rect.width,
        height: rect.height,
      };
    }

    publishScreenProjection({
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      viewportWidth,
      viewportHeight,
      visible: Number.isFinite(rect.width) && rect.width > 1 && rect.height > 1,
    });
  });

  return <group ref={groupRef} />;
}
