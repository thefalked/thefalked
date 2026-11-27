import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import { ExtrudeGeometry, Path, Shape, ShapeGeometry, type Group } from "three";
import { CRT_GLASS_HEIGHT, CRT_GLASS_WIDTH, CRT_GLASS_Y, CRT_GLASS_Z, damp } from "./crt-tv.logic";

const CABINET = "#3a254f";
const BEZEL = "#2e1b40";
const PLASTIC = "#4a3064";
const GRILLE = "#3d2754";
const TUBE = "#12081c";
const CHROME = "#ddd6fe";
const NEON = "#c026ff";
const NEON_HOT = "#e879f9";

const HALF_W = CRT_GLASS_WIDTH / 2;
const HALF_H = CRT_GLASS_HEIGHT / 2;

/** Gap between the glass edge and the bezel wall. The neon rim lives here. */
const LIP = 0.05;
const SIDE = 0.27;
/** Slimmer top bezel so the taller glass dominates the fascia. */
const TOP = 0.12;
const DECK = 0.56;
const BEVEL = 0.035;

const OPENING_HALF_W = HALF_W + LIP;
const OPENING_TOP = CRT_GLASS_Y + HALF_H + LIP;
const OPENING_BOTTOM = CRT_GLASS_Y - HALF_H - LIP;

const FASCIA_HALF_W = OPENING_HALF_W + SIDE;
const FASCIA_TOP = OPENING_TOP + TOP;
const FASCIA_BOTTOM = OPENING_BOTTOM - DECK;
const FASCIA_DEPTH = 0.12;
const FASCIA_Z = CRT_GLASS_Z - 0.09;
const FASCIA_FRONT = FASCIA_Z + FASCIA_DEPTH + BEVEL;

const SHELL_MARGIN = 0.08;
const SHELL_DEPTH = 1.6;
const SHELL_W = (FASCIA_HALF_W + SHELL_MARGIN) * 2;
const SHELL_TOP = FASCIA_TOP + SHELL_MARGIN;
const SHELL_BOTTOM = FASCIA_BOTTOM - SHELL_MARGIN;
const SHELL_H = SHELL_TOP - SHELL_BOTTOM;
const SHELL_Y = (SHELL_TOP + SHELL_BOTTOM) / 2;
const SHELL_FRONT = FASCIA_Z - BEVEL;
const SHELL_Z = SHELL_FRONT - SHELL_DEPTH / 2;
const SHELL_BACK = SHELL_FRONT - SHELL_DEPTH;

const DECK_Y = (OPENING_BOTTOM + FASCIA_BOTTOM) / 2;

function roundedRect<T extends Path>(
  path: T,
  left: number,
  bottom: number,
  right: number,
  top: number,
  r: number,
) {
  path.moveTo(left + r, bottom);
  path.lineTo(right - r, bottom);
  path.quadraticCurveTo(right, bottom, right, bottom + r);
  path.lineTo(right, top - r);
  path.quadraticCurveTo(right, top, right - r, top);
  path.lineTo(left + r, top);
  path.quadraticCurveTo(left, top, left, top - r);
  path.lineTo(left, bottom + r);
  path.quadraticCurveTo(left, bottom, left + r, bottom);
  return path;
}

function createFasciaGeometry() {
  // Bevel walls grow outward and shrink holes, so pre-offset both contours by BEVEL.
  const outer = roundedRect(
    new Shape(),
    -FASCIA_HALF_W + BEVEL,
    FASCIA_BOTTOM + BEVEL,
    FASCIA_HALF_W - BEVEL,
    FASCIA_TOP - BEVEL,
    0.22,
  );
  outer.holes.push(
    roundedRect(
      new Path(),
      -OPENING_HALF_W - BEVEL,
      OPENING_BOTTOM - BEVEL,
      OPENING_HALF_W + BEVEL,
      OPENING_TOP + BEVEL,
      0.12,
    ),
  );
  return new ExtrudeGeometry(outer, {
    depth: FASCIA_DEPTH,
    bevelEnabled: true,
    bevelThickness: BEVEL,
    bevelSize: BEVEL,
    bevelSegments: 4,
    curveSegments: 12,
  });
}

function createRimGeometry() {
  const inset = 0.012;
  const ring = roundedRect(
    new Shape(),
    -OPENING_HALF_W,
    OPENING_BOTTOM,
    OPENING_HALF_W,
    OPENING_TOP,
    0.1,
  );
  ring.holes.push(
    roundedRect(
      new Path(),
      -HALF_W - inset,
      CRT_GLASS_Y - HALF_H - inset,
      HALF_W + inset,
      CRT_GLASS_Y + HALF_H + inset,
      0.06,
    ),
  );
  return new ShapeGeometry(ring, 12);
}

type CrtTvModelViewProps = {
  lit: boolean;
  onTogglePower: () => void;
  onChannelStep: (direction: "prev" | "next") => void;
};

export function CrtTvModelView({ lit, onTogglePower, onChannelStep }: CrtTvModelViewProps) {
  const fascia = useMemo(createFasciaGeometry, []);
  const rim = useMemo(createRimGeometry, []);

  return (
    <group>
      <Cabinet />

      {/* front fascia: an extruded frame with a real hole for the glass */}
      <mesh geometry={fascia} position={[0, 0, FASCIA_Z]}>
        <meshStandardMaterial color={BEZEL} roughness={0.42} metalness={0.22} />
      </mesh>

      {/* tube face sits behind the glass so the opening always reads dark */}
      <mesh position={[0, CRT_GLASS_Y, SHELL_FRONT + 0.01]}>
        <planeGeometry args={[OPENING_HALF_W * 2, OPENING_TOP - OPENING_BOTTOM]} />
        <meshBasicMaterial color={TUBE} toneMapped={false} />
      </mesh>

      {/* neon rim fills the lip between the glass edge and the bezel wall */}
      <mesh geometry={rim} position={[0, 0, CRT_GLASS_Z + 0.01]}>
        <meshStandardMaterial
          color={NEON}
          emissive={NEON_HOT}
          emissiveIntensity={lit ? 1.6 : 0.12}
          roughness={0.25}
          metalness={0.4}
          toneMapped={false}
        />
      </mesh>

      <ControlDeck lit={lit} onTogglePower={onTogglePower} onChannelStep={onChannelStep} />
      <Antenna />
      <Pedestal />
    </group>
  );
}

function Cabinet() {
  return (
    <group>
      <RoundedBox
        args={[SHELL_W, SHELL_H, SHELL_DEPTH]}
        radius={0.18}
        smoothness={6}
        position={[0, SHELL_Y, SHELL_Z]}
      >
        <meshStandardMaterial color={CABINET} roughness={0.48} metalness={0.12} />
      </RoundedBox>

      {/* tapered tube housing: a four-sided frustum pointing backwards */}
      <group
        position={[0, SHELL_Y, SHELL_BACK - 0.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[1.17, 1, 0.92]}
      >
        <mesh rotation={[0, Math.PI / 4, 0]}>
          <cylinderGeometry args={[1.1, 2, 1.2, 4, 1]} />
          <meshStandardMaterial color={PLASTIC} roughness={0.55} metalness={0.08} flatShading />
        </mesh>
      </group>
      <RoundedBox
        args={[1.75, 1.3, 0.24]}
        radius={0.1}
        smoothness={4}
        position={[0, SHELL_Y, SHELL_BACK - 1.25]}
      >
        <meshStandardMaterial color={PLASTIC} roughness={0.55} metalness={0.08} />
      </RoundedBox>

      {/* top vent slats */}
      {Array.from({ length: 7 }, (_, index) => (
        <mesh key={index} position={[-0.9 + index * 0.3, SHELL_TOP + 0.005, SHELL_Z - 0.2]}>
          <boxGeometry args={[0.16, 0.012, 0.9]} />
          <meshStandardMaterial color={TUBE} roughness={0.7} />
        </mesh>
      ))}
    </group>
  );
}

const GRILLE_COLS = 10;
const GRILLE_ROWS = 4;
const GRILLE_X = -FASCIA_HALF_W + 0.78;

function ControlDeck({
  lit,
  onTogglePower,
  onChannelStep,
}: {
  lit: boolean;
  onTogglePower: () => void;
  onChannelStep: (direction: "prev" | "next") => void;
}) {
  const z = FASCIA_FRONT;

  return (
    <group>
      {/* speaker grille */}
      <RoundedBox
        args={[1.12, 0.36, 0.03]}
        radius={0.012}
        smoothness={3}
        position={[GRILLE_X, DECK_Y, z]}
      >
        <meshStandardMaterial color={GRILLE} roughness={0.6} metalness={0.2} />
      </RoundedBox>
      {Array.from({ length: GRILLE_COLS * GRILLE_ROWS }, (_, index) => {
        const col = index % GRILLE_COLS;
        const row = Math.floor(index / GRILLE_COLS);
        return (
          <mesh
            key={index}
            position={[
              GRILLE_X + (col - (GRILLE_COLS - 1) / 2) * 0.1,
              DECK_Y + (row - (GRILLE_ROWS - 1) / 2) * 0.075,
              z + 0.012,
            ]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.022, 0.022, 0.012, 10]} />
            <meshStandardMaterial color={TUBE} roughness={0.8} />
          </mesh>
        );
      })}

      {/* brand plate */}
      <RoundedBox
        args={[0.42, 0.1, 0.03]}
        radius={0.02}
        smoothness={3}
        position={[0.02, DECK_Y, z]}
      >
        <meshStandardMaterial color="#4c2a66" roughness={0.35} metalness={0.4} />
      </RoundedBox>

      <Knob
        position={[0.6, DECK_Y, z]}
        color={NEON_HOT}
        intensity={lit ? 0.9 : 0.08}
        label="Previous channel"
        onClick={() => onChannelStep("prev")}
      />
      <Knob
        position={[0.98, DECK_Y, z]}
        color={CHROME}
        intensity={lit ? 0.45 : 0.05}
        label="Next channel"
        onClick={() => onChannelStep("next")}
      />

      <PowerSwitch lit={lit} position={[1.45, DECK_Y, z]} onToggle={onTogglePower} />
    </group>
  );
}

type KnobProps = {
  position: [number, number, number];
  color: string;
  intensity: number;
  label: string;
  onClick: () => void;
};

function useControlCursor() {
  return {
    onPointerEnter: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      document.body.style.cursor = "pointer";
    },
    onPointerLeave: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      document.body.style.cursor = "auto";
    },
  };
}

function Knob({ position, color, intensity, label, onClick }: KnobProps) {
  const dialRef = useRef<Group>(null);
  const [turns, setTurns] = useState(0);
  const current = useRef(0);
  const cursor = useControlCursor();

  useFrame((_, delta) => {
    const dial = dialRef.current;
    if (!dial) return;
    current.current = damp(current.current, turns * (Math.PI / 5), 10, delta);
    dial.rotation.z = current.current;
  });

  return (
    <group position={position}>
      <mesh position={[0, 0, 0.01]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
        <cylinderGeometry args={[0.15, 0.15, 0.02, 32]} />
        <meshStandardMaterial color={PLASTIC} roughness={0.4} metalness={0.3} />
      </mesh>
      <group ref={dialRef}>
        <mesh position={[0, 0, 0.06]} rotation={[Math.PI / 2, 0, 0]} raycast={() => null}>
          <cylinderGeometry args={[0.11, 0.125, 0.09, 20]} />
          <meshStandardMaterial
            color={color}
            emissive={NEON}
            emissiveIntensity={intensity}
            roughness={0.3}
            metalness={0.55}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.05, 0.106]} raycast={() => null}>
          <boxGeometry args={[0.018, 0.07, 0.006]} />
          <meshStandardMaterial
            color={NEON_HOT}
            emissive={NEON_HOT}
            emissiveIntensity={intensity * 2}
            toneMapped={false}
          />
        </mesh>
      </group>
      {/* Raycast-only hit volume. Decorative meshes above skip raycasts. */}
      <mesh
        position={[0, 0, 0.05]}
        name={label}
        onClick={(event) => {
          event.stopPropagation();
          setTurns((value) => value + 1);
          onClick();
        }}
        onPointerEnter={cursor.onPointerEnter}
        onPointerLeave={cursor.onPointerLeave}
      >
        <cylinderGeometry args={[0.22, 0.22, 0.2, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

type PowerSwitchProps = {
  lit: boolean;
  position: [number, number, number];
  onToggle: () => void;
};

function PowerSwitch({ lit, position, onToggle }: PowerSwitchProps) {
  const cursor = useControlCursor();

  return (
    <group position={position}>
      <mesh position={[0, 0.08, 0.01]} raycast={() => null}>
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshStandardMaterial
          color={lit ? "#4ade80" : "#14532d"}
          emissive={lit ? "#22c55e" : "#052e16"}
          emissiveIntensity={lit ? 2.2 : 0.2}
          toneMapped={false}
        />
      </mesh>
      <RoundedBox
        args={[0.18, 0.1, 0.06]}
        radius={0.02}
        smoothness={3}
        position={[0, -0.08, 0.01]}
        raycast={() => null}
      >
        <meshStandardMaterial
          color={lit ? "#5b3d78" : "#1a0f28"}
          emissive={lit ? NEON : "#000000"}
          emissiveIntensity={lit ? 0.15 : 0}
          roughness={0.4}
          metalness={0.3}
        />
      </RoundedBox>
      <mesh
        position={[0, 0, 0.04]}
        name="Power"
        onClick={(event) => {
          event.stopPropagation();
          onToggle();
        }}
        onPointerEnter={cursor.onPointerEnter}
        onPointerLeave={cursor.onPointerLeave}
      >
        <boxGeometry args={[0.34, 0.4, 0.22]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

const ROD_LOWER = 0.3;
const ROD_UPPER = 0.26;

function Antenna() {
  const z = SHELL_Z - 0.25;

  return (
    <group position={[0, SHELL_TOP, z]}>
      <mesh position={[0, 0.03, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 0.07, 20]} />
        <meshStandardMaterial color={PLASTIC} roughness={0.45} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <sphereGeometry args={[0.09, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={PLASTIC} roughness={0.4} metalness={0.25} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.03, 0.1, 0]} rotation={[-0.1, 0, -side * 0.42]}>
          <mesh position={[0, ROD_LOWER / 2, 0]}>
            <cylinderGeometry args={[0.014, 0.017, ROD_LOWER, 10]} />
            <meshStandardMaterial color={CHROME} roughness={0.25} metalness={0.85} />
          </mesh>
          <mesh position={[0, ROD_LOWER + ROD_UPPER / 2, 0]}>
            <cylinderGeometry args={[0.009, 0.011, ROD_UPPER, 8]} />
            <meshStandardMaterial color={CHROME} roughness={0.25} metalness={0.85} />
          </mesh>
          <mesh position={[0, ROD_LOWER + ROD_UPPER, 0]}>
            <sphereGeometry args={[0.02, 10, 10]} />
            <meshStandardMaterial color={CHROME} roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Pedestal() {
  const z = SHELL_Z + 0.1;

  return (
    <group>
      <RoundedBox
        args={[1.5, 0.2, 1]}
        radius={0.06}
        smoothness={4}
        position={[0, SHELL_BOTTOM - 0.08, z]}
      >
        <meshStandardMaterial color="#241432" roughness={0.5} metalness={0.2} />
      </RoundedBox>
      <RoundedBox
        args={[2.2, 0.09, 1.35]}
        radius={0.04}
        smoothness={4}
        position={[0, SHELL_BOTTOM - 0.22, z]}
      >
        <meshStandardMaterial color="#1a0e26" roughness={0.55} metalness={0.15} />
      </RoundedBox>
    </group>
  );
}
