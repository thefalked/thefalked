import { RoundedBox } from "@react-three/drei";
import { ExtrudeGeometry, Path, Shape } from "three";
import type { ExtrudeGeometryOptions } from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import {
  PHONE_BODY_HEIGHT,
  PHONE_BODY_WIDTH,
  PHONE_GLASS_HEIGHT,
  PHONE_GLASS_WIDTH,
  PHONE_GLASS_Y,
} from "./phone-shell.logic";

const BODY = "#241430";
const FRAME = "#5b3a78";
const METAL = "#d8b4fe";
const NEON = "#c026ff";
const NEON_HOT = "#e879f9";
const INK = "#050208";

const BODY_R = 0.24;
const BEVEL = 0.035;
const CHASSIS_DEPTH = 0.11;
/** Front face of the chassis, kept behind the glass plane at PHONE_GLASS_Z. */
const FRONT_Z = 0.085;

const WELL_W = PHONE_GLASS_WIDTH + 0.1;
const WELL_H = PHONE_GLASS_HEIGHT + 0.1;
/** Must stay <= ~0.17 so the square glass corners remain inside the well. */
const WELL_R = 0.15;
const LIP = 0.02;
const LIP_BEVEL = 0.006;
const LIP_DEPTH = 0.02;
const LIP_Z = 0.088;
const WELL_Z = LIP_Z + LIP_DEPTH + LIP_BEVEL + 0.0005;

const SIDE_X = PHONE_BODY_WIDTH / 2;
const SIDE_Z = FRONT_Z - (CHASSIS_DEPTH + BEVEL * 2) / 2;

function traceRoundedRect<T extends Path>(path: T, w: number, h: number, r: number): T {
  const x = -w / 2;
  const y = -h / 2;
  path.moveTo(x + r, y);
  path.lineTo(x + w - r, y);
  path.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  path.lineTo(x + w, y + h - r);
  path.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  path.lineTo(x + r, y + h);
  path.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x, y + r);
  path.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return path;
}

function roundedRect(w: number, h: number, r: number) {
  return traceRoundedRect(new Shape(), w, h, r);
}

function roundedRing(w: number, h: number, r: number, thickness: number) {
  const shape = roundedRect(w, h, r);
  const holeR = Math.max(0.02, r - thickness);
  shape.holes.push(traceRoundedRect(new Path(), w - thickness * 2, h - thickness * 2, holeR));
  return shape;
}

/** ExtrudeGeometry is non-indexed, so welding vertices is what lets the bevel shade smoothly. */
function smoothExtrude(shape: Shape, options: ExtrudeGeometryOptions) {
  const raw = new ExtrudeGeometry(shape, options);
  raw.deleteAttribute("normal");
  raw.deleteAttribute("uv");
  const geometry = mergeVertices(raw, 1e-5);
  geometry.computeVertexNormals();
  raw.dispose();
  return geometry;
}

const BODY_SEGMENTS = 28;
const NEON_SEGMENTS = 48;

const CHASSIS_SHAPE = roundedRect(
  PHONE_BODY_WIDTH - BEVEL * 2,
  PHONE_BODY_HEIGHT - BEVEL * 2,
  BODY_R - BEVEL,
);
const CHASSIS_OPTIONS: ExtrudeGeometryOptions = {
  depth: CHASSIS_DEPTH,
  bevelEnabled: true,
  bevelSize: BEVEL,
  bevelThickness: BEVEL,
  bevelSegments: 6,
  curveSegments: 18,
};
const CHASSIS_GEOMETRY = smoothExtrude(CHASSIS_SHAPE, CHASSIS_OPTIONS);
const FRONT_PANEL_SHAPE = roundedRect(
  PHONE_BODY_WIDTH - BEVEL * 2,
  PHONE_BODY_HEIGHT - BEVEL * 2,
  BODY_R - BEVEL,
);

const EDGE_CORE_SHAPE = roundedRing(
  PHONE_BODY_WIDTH - BEVEL * 2 + 0.008,
  PHONE_BODY_HEIGHT - BEVEL * 2 + 0.008,
  BODY_R - BEVEL + 0.004,
  0.018,
);
const EDGE_SOFT_SHAPE = roundedRing(
  PHONE_BODY_WIDTH - BEVEL * 2 + 0.03,
  PHONE_BODY_HEIGHT - BEVEL * 2 + 0.03,
  BODY_R - BEVEL + 0.015,
  0.04,
);
const HALO_INNER_SHAPE = roundedRect(
  PHONE_BODY_WIDTH + 0.08,
  PHONE_BODY_HEIGHT + 0.08,
  BODY_R + 0.04,
);
const HALO_OUTER_SHAPE = roundedRect(PHONE_BODY_WIDTH + 0.2, PHONE_BODY_HEIGHT + 0.2, BODY_R + 0.1);

const LIP_SHAPE = roundedRect(
  WELL_W + LIP * 2 - LIP_BEVEL * 2,
  WELL_H + LIP * 2 - LIP_BEVEL * 2,
  WELL_R + LIP - LIP_BEVEL,
);
const LIP_OPTIONS: ExtrudeGeometryOptions = {
  depth: LIP_DEPTH,
  bevelEnabled: true,
  bevelSize: LIP_BEVEL,
  bevelThickness: LIP_BEVEL,
  bevelSegments: 5,
  curveSegments: 16,
};
const LIP_GEOMETRY = smoothExtrude(LIP_SHAPE, LIP_OPTIONS);
const WELL_SHAPE = roundedRect(WELL_W, WELL_H, WELL_R);
const WELL_CORE_SHAPE = roundedRing(WELL_W + 0.02, WELL_H + 0.02, WELL_R + 0.01, 0.016);
const WELL_SOFT_SHAPE = roundedRing(WELL_W + 0.05, WELL_H + 0.05, WELL_R + 0.025, 0.036);

const noRaycast = () => null;

type PhoneShellModelViewProps = {
  lit: boolean;
  onTogglePower: () => void;
};

/**
 * Rounded smartphone chassis for compact viewports.
 * No camera island. Neon edges use soft layered rings when powered on.
 */
export function PhoneShellModelView({ lit, onTogglePower }: PhoneShellModelViewProps) {
  const bodyY = PHONE_GLASS_Y;

  return (
    <group>
      <mesh position={[0, bodyY, SIDE_Z - 0.12]} raycast={noRaycast}>
        <shapeGeometry args={[HALO_OUTER_SHAPE, NEON_SEGMENTS]} />
        <meshBasicMaterial
          color={NEON}
          transparent
          opacity={lit ? 0.12 : 0.02}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, bodyY, SIDE_Z - 0.11]} raycast={noRaycast}>
        <shapeGeometry args={[HALO_INNER_SHAPE, NEON_SEGMENTS]} />
        <meshBasicMaterial
          color={NEON_HOT}
          transparent
          opacity={lit ? 0.22 : 0.04}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      <mesh
        geometry={CHASSIS_GEOMETRY}
        position={[0, bodyY, FRONT_Z - CHASSIS_DEPTH - BEVEL]}
        raycast={noRaycast}
      >
        <meshStandardMaterial
          color={FRAME}
          emissive={NEON}
          emissiveIntensity={lit ? 0.14 : 0}
          roughness={0.3}
          metalness={0.65}
        />
      </mesh>

      <mesh position={[0, bodyY, FRONT_Z + 0.0005]} raycast={noRaycast}>
        <shapeGeometry args={[FRONT_PANEL_SHAPE, BODY_SEGMENTS]} />
        <meshStandardMaterial color={BODY} roughness={0.22} metalness={0.35} />
      </mesh>

      {/* soft body neon: wide bloom + tighter core */}
      <mesh position={[0, bodyY, FRONT_Z + 0.001]} raycast={noRaycast}>
        <shapeGeometry args={[EDGE_SOFT_SHAPE, NEON_SEGMENTS]} />
        <meshBasicMaterial
          color={NEON_HOT}
          transparent
          opacity={lit ? 0.28 : 0.04}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, bodyY, FRONT_Z + 0.0015]} raycast={noRaycast}>
        <shapeGeometry args={[EDGE_CORE_SHAPE, NEON_SEGMENTS]} />
        <meshBasicMaterial
          color={NEON_HOT}
          transparent
          opacity={lit ? 0.7 : 0.08}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      <mesh geometry={LIP_GEOMETRY} position={[0, PHONE_GLASS_Y, LIP_Z]} raycast={noRaycast}>
        <meshStandardMaterial color="#140a1c" roughness={0.35} metalness={0.4} />
      </mesh>

      <mesh position={[0, PHONE_GLASS_Y, WELL_Z]} raycast={noRaycast}>
        <shapeGeometry args={[WELL_SHAPE, BODY_SEGMENTS]} />
        <meshBasicMaterial color={INK} toneMapped={false} />
      </mesh>

      <mesh position={[0, PHONE_GLASS_Y, WELL_Z + 0.0005]} raycast={noRaycast}>
        <shapeGeometry args={[WELL_SOFT_SHAPE, NEON_SEGMENTS]} />
        <meshBasicMaterial
          color={NEON}
          transparent
          opacity={lit ? 0.26 : 0.04}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, PHONE_GLASS_Y, WELL_Z + 0.001]} raycast={noRaycast}>
        <shapeGeometry args={[WELL_CORE_SHAPE, NEON_SEGMENTS]} />
        <meshBasicMaterial
          color={NEON}
          transparent
          opacity={lit ? 0.62 : 0.08}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>

      <RoundedBox
        args={[0.04, 0.3, 0.07]}
        radius={0.016}
        smoothness={4}
        position={[SIDE_X + 0.008, PHONE_GLASS_Y + 0.4, SIDE_Z]}
        onClick={(event) => {
          event.stopPropagation();
          onTogglePower();
        }}
        onPointerEnter={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerLeave={(event) => {
          event.stopPropagation();
          document.body.style.cursor = "auto";
        }}
      >
        <meshStandardMaterial
          color={lit ? METAL : "#4c2a66"}
          emissive={lit ? NEON : "#000000"}
          emissiveIntensity={lit ? 0.3 : 0}
          roughness={0.3}
          metalness={0.6}
        />
      </RoundedBox>

      {[0.62, 0.34].map((offset) => (
        <RoundedBox
          key={offset}
          args={[0.032, 0.2, 0.06]}
          radius={0.012}
          smoothness={4}
          position={[-(SIDE_X + 0.006), PHONE_GLASS_Y + offset, SIDE_Z]}
          raycast={noRaycast}
        >
          <meshStandardMaterial color={METAL} roughness={0.3} metalness={0.6} />
        </RoundedBox>
      ))}
    </group>
  );
}
