import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  AdditiveBlending,
  CanvasTexture,
  DynamicDrawUsage,
  InstancedBufferAttribute,
  Object3D,
  Vector3,
  type InstancedMesh,
  type ShaderMaterial,
} from "three";
import { getPointerNdc, subscribePointerNdc } from "../../lib/pointer-world";
import {
  advanceMatrixGlyph,
  createGlyphAtlas,
  createMatrixGlyphs,
  MATRIX_GLYPHS,
  type MatrixGlyph,
} from "./matrix-rain.logic";

type MatrixRainViewProps = {
  count: number;
  /** Pack the rain into a tighter curtain around the phone. */
  compact?: boolean;
};

const vertexShader = /* glsl */ `
  attribute float aGlyph;
  attribute float aBright;
  varying vec2 vUv;
  varying float vGlyph;
  varying float vBright;

  void main() {
    vUv = uv;
    vGlyph = aGlyph;
    vBright = aBright;
    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = /* glsl */ `
  uniform sampler2D uAtlas;
  uniform float uCount;
  varying vec2 vUv;
  varying float vGlyph;
  varying float vBright;

  void main() {
    float u = (vGlyph + vUv.x) / uCount;
    vec4 texel = texture2D(uAtlas, vec2(u, vUv.y));
    if (texel.a < 0.12) discard;
    vec3 tint = mix(vec3(0.55, 0.08, 0.85), vec3(0.95, 0.55, 1.0), vBright);
    gl_FragColor = vec4(texel.rgb * tint * (0.55 + vBright), texel.a * (0.35 + vBright * 0.65));
  }
`;

const dummy = new Object3D();
const pointerWorld = { x: 0, y: 0 };
const unprojectScratch = new Vector3();
const directionScratch = new Vector3();

export function MatrixRainView({ count, compact = false }: MatrixRainViewProps) {
  const meshRef = useRef<InstancedMesh>(null);
  const materialRef = useRef<ShaderMaterial>(null);
  const glyphsRef = useRef<MatrixGlyph[]>([]);
  const pointerNdc = useRef(getPointerNdc());
  const { camera } = useThree();

  const glyphs = useMemo(
    () =>
      createMatrixGlyphs(count, Math.random, {
        fieldWidth: compact ? 12 : 26,
        fieldHeight: compact ? 16 : 18,
      }),
    [compact, count],
  );
  glyphsRef.current = glyphs;

  const atlasTexture = useMemo(() => {
    if (typeof document === "undefined") return null;
    const atlas = createGlyphAtlas();
    const texture = new CanvasTexture(atlas.canvas);
    texture.needsUpdate = true;
    return texture;
  }, []);

  const glyphArray = useMemo(() => {
    const values = new Float32Array(count);
    for (let i = 0; i < count; i += 1) values[i] = glyphs[i]?.glyphIndex ?? 0;
    return values;
  }, [count, glyphs]);

  const brightArray = useMemo(() => {
    const values = new Float32Array(count);
    for (let i = 0; i < count; i += 1) values[i] = glyphs[i]?.brightness ?? 1;
    return values;
  }, [count, glyphs]);

  const glyphAttr = useRef<InstancedBufferAttribute | null>(null);
  const brightAttr = useRef<InstancedBufferAttribute | null>(null);

  useEffect(
    () =>
      subscribePointerNdc((x, y) => {
        pointerNdc.current = { x, y };
      }),
    [],
  );

  useEffect(() => {
    return () => {
      atlasTexture?.dispose();
    };
  }, [atlasTexture]);

  // Drop stale attributes when the particle budget changes. useFrame rebinds them.
  useEffect(() => {
    glyphAttr.current = null;
    brightAttr.current = null;
  }, [brightArray, count, glyphArray]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh || !atlasTexture) return;

    if (!glyphAttr.current || !brightAttr.current) {
      const nextGlyph = new InstancedBufferAttribute(glyphArray, 1);
      nextGlyph.setUsage(DynamicDrawUsage);
      const nextBright = new InstancedBufferAttribute(brightArray, 1);
      nextBright.setUsage(DynamicDrawUsage);
      mesh.geometry.setAttribute("aGlyph", nextGlyph);
      mesh.geometry.setAttribute("aBright", nextBright);
      mesh.count = count;
      glyphAttr.current = nextGlyph;
      brightAttr.current = nextBright;
    }

    // Intersect the pointer ray with the rain plane (glyphs live near z = -2.5).
    const rainPlaneZ = -2.5;
    unprojectScratch.set(pointerNdc.current.x, pointerNdc.current.y, 0.5).unproject(camera);
    directionScratch.copy(unprojectScratch).sub(camera.position).normalize();
    const distance =
      Math.abs(directionScratch.z) > 0.001
        ? (rainPlaneZ - camera.position.z) / directionScratch.z
        : 8;
    pointerWorld.x = camera.position.x + directionScratch.x * distance;
    pointerWorld.y = camera.position.y + directionScratch.y * distance;

    const list = glyphsRef.current;
    for (let i = 0; i < list.length; i += 1) {
      const glyph = list[i];
      if (!glyph) continue;
      advanceMatrixGlyph(glyph, delta, pointerWorld);
      dummy.position.set(glyph.x, glyph.y, glyph.z);
      dummy.scale.setScalar(compact ? 0.34 : 0.28);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      glyphArray[i] = glyph.glyphIndex;
      brightArray[i] = glyph.brightness;
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (glyphAttr.current) {
      glyphAttr.current.needsUpdate = true;
    }
    if (brightAttr.current) {
      brightAttr.current.needsUpdate = true;
    }
  });

  if (!atlasTexture) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
      <planeGeometry args={[1, 1.25]} />
      <shaderMaterial
        ref={materialRef}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
        uniforms={{
          uAtlas: { value: atlasTexture },
          uCount: { value: MATRIX_GLYPHS.length },
        }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
      />
    </instancedMesh>
  );
}
