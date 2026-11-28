import { Canvas, useFrame } from "@react-three/fiber";
import type { Section } from "../../data/portfolio";
import type { QualityConfig } from "../../lib/quality";
import { CrtTv } from "../crt-tv";
import { PhoneShell } from "../phone-shell";
import { MatrixRainView } from "./matrix-rain.view";
import { sceneStyles } from "./scene-3d.styles";

const { root, canvas } = sceneStyles();

type Scene3DCanvasViewProps = {
  section: Section;
  poweredOn: boolean;
  compact: boolean;
  config: QualityConfig;
  onNavigate: (section: Section) => void;
  onTogglePower: () => void;
  onFrameDelta: (deltaSeconds: number) => void;
};

function QualitySampler({ onFrameDelta }: { onFrameDelta: (deltaSeconds: number) => void }) {
  useFrame((_, delta) => {
    onFrameDelta(delta);
  });
  return null;
}

export function Scene3DCanvasView({
  section,
  poweredOn,
  compact,
  config,
  onNavigate,
  onTogglePower,
  onFrameDelta,
}: Scene3DCanvasViewProps) {
  return (
    <div className={root()}>
      <Canvas
        key={compact ? "phone" : "crt"}
        className={canvas()}
        style={{ pointerEvents: "auto" }}
        dpr={[1, config.dprCap]}
        gl={{
          antialias: !compact,
          powerPreference: "high-performance",
          alpha: true,
        }}
        camera={
          compact
            ? { position: [0, 0.0, 6.1], fov: 38, near: 0.1, far: 28 }
            : { position: [0, 0.05, 5.8], fov: 38, near: 0.1, far: 40 }
        }
      >
        <color attach="background" args={["#05020a"]} />
        <fog attach="fog" args={compact ? ["#05020a", 14, 28] : ["#05020a", 14, 32]} />
        <ambientLight intensity={compact ? 0.55 : 0.48} />
        <hemisphereLight args={["#f5d0fe", "#1a0a28", compact ? 0.55 : 0.7]} />
        {!compact ? (
          <>
            <spotLight
              position={[0, 3.2, 5.2]}
              angle={0.55}
              penumbra={0.75}
              intensity={26}
              color="#f8e7ff"
              castShadow={false}
            />
            <pointLight position={[2.5, 1.8, 4.2]} intensity={20} color="#e879f9" distance={18} />
            <pointLight position={[-2.5, 0.8, 4]} intensity={16} color="#c026ff" distance={16} />
            <pointLight position={[0, -0.8, 3.5]} intensity={12} color="#d8b4fe" distance={12} />
          </>
        ) : (
          <>
            <pointLight position={[0, 2.2, 4]} intensity={18} color="#f8e7ff" distance={14} />
            <pointLight position={[1.4, 0.6, 3.2]} intensity={10} color="#e879f9" distance={10} />
            <pointLight position={[-1.4, 0.4, 3]} intensity={8} color="#c026ff" distance={10} />
          </>
        )}
        <QualitySampler onFrameDelta={onFrameDelta} />
        <MatrixRainView
          key={`rain-${config.particles}-${compact ? "m" : "d"}`}
          count={config.particles}
          compact={compact}
        />
        {compact ? (
          <PhoneShell section={section} poweredOn={poweredOn} onTogglePower={onTogglePower} />
        ) : (
          <CrtTv
            section={section}
            poweredOn={poweredOn}
            tiltEnabled={config.tilt}
            onNavigate={onNavigate}
            onTogglePower={onTogglePower}
          />
        )}
      </Canvas>
    </div>
  );
}
