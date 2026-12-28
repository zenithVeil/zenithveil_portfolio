import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { OpeningAdapterProps } from '../types';

/** Deterministic PRNG so star positions stay stable across renders. */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
}

/** Creates a soft circular radial sprite texture for subtle non-harsh starlight. */
function createSoftDotTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(
      size / 2,
      size / 2,
      0,
      size / 2,
      size / 2,
      size / 2
    );
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.28, 'rgba(232, 238, 248, 0.72)');
    gradient.addColorStop(0.65, 'rgba(184, 199, 224, 0.14)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

interface LayerGeometryData {
  positions: Float32Array;
  colors: Float32Array;
}

function buildSpiralLayer(
  count: number,
  seed: number,
  radiusMax: number,
  arms: number,
  thickness: number,
  accentColor: string
): LayerGeometryData {
  const rand = createSeededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const core = new THREE.Color('#e8edf5');
  const mid = new THREE.Color(accentColor);
  const outer = new THREE.Color('#475569');
  const mixed = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const t = Math.pow(rand(), 1.35);
    const radius = 0.25 + t * radiusMax;
    const armIndex = i % arms;
    const baseAngle = (armIndex / arms) * Math.PI * 2;
    const swirl = radius * 1.15;
    const scatter = (rand() - 0.5) * (0.45 + t * 1.35);

    positions[i3] = Math.cos(baseAngle + swirl) * radius + scatter * 0.85;
    positions[i3 + 1] = (rand() - 0.5) * thickness * (1 - t * 0.45);
    positions[i3 + 2] = Math.sin(baseAngle + swirl) * radius + (rand() - 0.5) * (0.45 + t * 1.25);

    if (t < 0.35) {
      mixed.copy(core).lerp(mid, t / 0.35);
    } else {
      mixed.copy(mid).lerp(outer, (t - 0.35) / 0.65);
    }
    const brightness = 0.52 + rand() * 0.48;
    colors[i3] = mixed.r * brightness;
    colors[i3 + 1] = mixed.g * brightness;
    colors[i3 + 2] = mixed.b * brightness;
  }

  return { positions, colors };
}

function buildDeepFieldLayer(count: number, seed: number, spread: number): LayerGeometryData {
  const rand = createSeededRandom(seed);
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const dim = new THREE.Color('#64748b');
  const bright = new THREE.Color('#dbe4f0');
  const mixed = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const u = rand() * 2 - 1;
    const theta = rand() * Math.PI * 2;
    const r = spread * (0.42 + rand() * 0.58);
    const root = Math.sqrt(Math.max(0, 1 - u * u));

    positions[i3] = r * root * Math.cos(theta);
    positions[i3 + 1] = r * root * Math.sin(theta) * 0.72;
    positions[i3 + 2] = r * u - 2.2;

    mixed.copy(dim).lerp(bright, Math.pow(rand(), 1.6));
    const intensity = 0.38 + rand() * 0.52;
    colors[i3] = mixed.r * intensity;
    colors[i3 + 1] = mixed.g * intensity;
    colors[i3 + 2] = mixed.b * intensity;
  }

  return { positions, colors };
}

function GalaxySceneContent({
  background,
  sceneStateRef,
  parallaxRef,
  motion,
  accentColor,
}: Omit<OpeningAdapterProps, 'baseColor' | 'reducedMotion'>) {
  const farRef = useRef<THREE.Group>(null);
  const midRef = useRef<THREE.Group>(null);
  const nearRef = useRef<THREE.Group>(null);

  const farMatRef = useRef<THREE.PointsMaterial>(null);
  const midMatRef = useRef<THREE.PointsMaterial>(null);
  const nearMatRef = useRef<THREE.PointsMaterial>(null);

  const { camera } = useThree();
  const spriteTexture = useMemo(() => createSoftDotTexture(), []);

  const density = Math.max(0.2, background.effects.particleDensity);
  const farLayer = useMemo(
    () => buildDeepFieldLayer(Math.round(900 * density), 104729, 13),
    [density]
  );
  const midLayer = useMemo(
    () => buildSpiralLayer(Math.round(2200 * density), 224737, 5.4, 3, 0.42, accentColor),
    [density, accentColor]
  );
  const nearLayer = useMemo(
    () => buildDeepFieldLayer(Math.round(240 * density), 350377, 8.5),
    [density]
  );

  const farGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(farLayer.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(farLayer.colors, 3));
    return geo;
  }, [farLayer]);

  const midGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(midLayer.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(midLayer.colors, 3));
    return geo;
  }, [midLayer]);

  const nearGeo = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(nearLayer.positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(nearLayer.colors, 3));
    return geo;
  }, [nearLayer]);

  useEffect(() => {
    return () => {
      farGeo.dispose();
      midGeo.dispose();
      nearGeo.dispose();
      spriteTexture.dispose();
    };
  }, [farGeo, midGeo, nearGeo, spriteTexture]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const s = sceneStateRef.current;
    const p = parallaxRef.current;
    const strength = background.effects.enableParallax ? motion.parallaxStrength : 0;

    // Smooth camera retreat and very subtle parallax gaze offset.
    const targetCamX = p.x * strength * 4.5;
    const targetCamY = -p.y * strength * 3.2;
    camera.position.x += (targetCamX - camera.position.x) * 0.08;
    camera.position.y += (targetCamY - camera.position.y) * 0.08;
    camera.position.z = s.cameraDistance;
    camera.lookAt(0, 0, 0);

    // Distinct parallax speeds & gentle orbital rotation per depth layer.
    if (farRef.current) {
      farRef.current.position.x = p.x * strength * 1.4;
      farRef.current.position.y = -p.y * strength * 1.0;
      farRef.current.rotation.y += delta * 0.006 * s.driftSpeed;
    }

    if (midRef.current) {
      midRef.current.position.x = p.x * strength * 3.2;
      midRef.current.position.y = -p.y * strength * 2.4;
      midRef.current.rotation.x = s.tiltX + p.y * strength * 0.65;
      midRef.current.rotation.z = s.tiltY + p.x * strength * 0.35;
      midRef.current.rotation.y += delta * 0.036 * s.driftSpeed;
    }

    if (nearRef.current) {
      nearRef.current.position.x = p.x * strength * 5.6;
      nearRef.current.position.y = -p.y * strength * 4.1;
      nearRef.current.rotation.y -= delta * 0.012 * s.driftSpeed;
    }

    if (farMatRef.current) {
      farMatRef.current.opacity = Math.min(1, s.ambientOpacity * 0.58);
    }
    if (midMatRef.current) {
      midMatRef.current.opacity = Math.min(1, s.ambientOpacity * 0.88);
    }
    if (nearMatRef.current) {
      nearMatRef.current.opacity = Math.min(1, s.ambientOpacity * 0.42);
    }
  });

  return (
    <>
      <group ref={farRef}>
        <points geometry={farGeo}>
          <pointsMaterial
            ref={farMatRef}
            map={spriteTexture}
            size={0.075}
            sizeAttenuation
            vertexColors
            transparent
            opacity={0.4}
            depthWrite={false}
          />
        </points>
      </group>

      <group ref={midRef}>
        <points geometry={midGeo}>
          <pointsMaterial
            ref={midMatRef}
            map={spriteTexture}
            size={0.09}
            sizeAttenuation
            vertexColors
            transparent
            opacity={0.65}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>
      </group>

      <group ref={nearRef}>
        <points geometry={nearGeo}>
          <pointsMaterial
            ref={nearMatRef}
            map={spriteTexture}
            size={0.055}
            sizeAttenuation
            vertexColors
            transparent
            opacity={0.3}
            depthWrite={false}
          />
        </points>
      </group>
    </>
  );
}

/**
 * Initial replaceable galaxy adapter for the opening view ONLY.
 * Swap or rewrite this file whenever final visual art direction is provided.
 */
export function InitialGalaxyAdapter(props: OpeningAdapterProps) {
  return (
    <div
      className="h-full w-full"
      aria-hidden="true"
      data-testid="opening-initial-galaxy-adapter"
      style={{ backgroundColor: props.baseColor }}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: 46, near: 0.1, far: 48, position: [0, 0, props.background.effects.cameraDistance] }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <GalaxySceneContent
          background={props.background}
          sceneStateRef={props.sceneStateRef}
          parallaxRef={props.parallaxRef}
          motion={props.motion}
          accentColor={props.accentColor}
        />
      </Canvas>
    </div>
  );
}

export default InitialGalaxyAdapter;
