"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Galaxy, JuanStop, Place, ProjectStop } from "@/content/universe";
import { Constellation } from "./constellation";
import { frames, moveLabel, seeded, type Labels } from "./geometry";
import { Glow } from "./glow";
import { setCursor, type Palette } from "./palette";
import { galaxyFragment, galaxyVertex } from "./shaders";
import { SolarSystem } from "./solar-system";

type Value = RefObject<number>;

const labelPoint = new THREE.Vector3();

function Spiral({ galaxy, palette, light, clock, near, strength }: { galaxy: Galaxy; palette: Palette; light: boolean; clock: Value; near: Value; strength: Value }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const random = seeded(galaxy.id.length * 131 + 7);
    const count = galaxy.kind === "juan" ? 16000 : 8000;
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      const radius = 0.3 + random() ** 1.7 * 15;
      const spread = (random() + random() + random() - 1.5) * (0.5 + 1.1 / (1 + radius * 0.4));
      const height = (random() + random() - 1) * (0.25 + 1.5 * Math.exp(-radius * 0.45));
      seeds.set([radius, spread, height, random()], i * 4);
    }
    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 4));
    buffer.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    return buffer;
  }, [galaxy]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uNear: { value: 0 },
      uPixel: { value: dpr },
      uArms: { value: galaxy.arms },
      uOpacity: { value: palette.galaxyOpacity },
      uCore: { value: new THREE.Color(palette.core) },
      uArm: { value: new THREE.Color(galaxy.color).multiplyScalar(light ? 0.35 : 1) },
    }),
    [galaxy, palette, light, dpr],
  );

  useFrame(() => {
    if (!material.current) return;
    material.current.uniforms.uTime.value = clock.current;
    material.current.uniforms.uNear.value = near.current;
    material.current.uniforms.uOpacity.value = palette.galaxyOpacity * strength.current;
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        key={`${light}-${dpr}`}
        ref={material}
        vertexShader={galaxyVertex}
        fragmentShader={galaxyFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={light ? THREE.NormalBlending : THREE.AdditiveBlending}
      />
    </points>
  );
}

export function GalaxyBody({
  galaxy,
  place,
  palette,
  light,
  still,
  clock,
  labels,
  onTravel,
}: {
  galaxy: Galaxy;
  place: Place;
  palette: Palette;
  light: boolean;
  still: boolean;
  clock: Value;
  labels: Labels;
  onTravel: (path: string) => void;
}) {
  const inside = place.galaxy?.id === galaxy.id;
  const away = place.galaxy !== null && !inside;
  const near = useRef(0);
  const strength = useRef(1);
  const spiral = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);

  // Ao chegar perto, o miolo de estrelas se abre e o que há dentro da galáxia cresce no lugar dele.
  useFrame(({ camera, size }, delta) => {
    const goal = inside ? 1 : 0;
    near.current = still ? goal : near.current + (goal - near.current) * (1 - Math.exp(-Math.min(delta, 0.1) * 2.4));
    if (inner.current) {
      inner.current.visible = near.current > 0.02;
      inner.current.scale.setScalar(Math.max(near.current, 0.001));
    }
    // Dentro de uma galáxia, as outras ficam apagadas ao fundo para não disputar atenção.
    const target = away ? 0.25 : 1;
    strength.current = still ? target : strength.current + (target - strength.current) * (1 - Math.exp(-Math.min(delta, 0.1) * 2.4));
    core.current?.scale.setScalar(Math.max((1 - near.current) * strength.current, 0.001));
    spiral.current?.scale.setScalar(galaxy.scale + (1 - galaxy.scale) * near.current);
    labelPoint.copy(frames[galaxy.id].center);
    labelPoint.y -= 6.5 * galaxy.scale;
    moveLabel(labels, galaxy.id, labelPoint, camera, size);
  }, -1);

  const shared = { palette, clock, labels, onTravel };

  return (
    <group position={galaxy.position} rotation={galaxy.tilt}>
      <group ref={spiral}>
        <Spiral galaxy={galaxy} palette={palette} light={light} clock={clock} near={near} strength={strength} />
        <group ref={core}>
          <Glow size={3.4} color={galaxy.color} strength={palette.glow * 0.5} />
          <Glow size={1.5} color={light ? galaxy.color : "#ffdca8"} strength={palette.glow} />
        </group>
      </group>
      <group ref={inner}>
        {galaxy.kind === "juan" ? (
          <SolarSystem active={inside ? (place.stop as JuanStop | null) : null} {...shared} />
        ) : (
          <Constellation
            project={galaxy}
            active={inside ? (place.stop as ProjectStop | null) : null}
            light={light}
            {...shared}
          />
        )}
      </group>
      {!inside && (
        <mesh
          scale={galaxy.scale}
          onClick={(event) => {
            if (event.delta > 6) return;
            event.stopPropagation();
            onTravel(galaxy.id);
          }}
          onPointerOver={() => setCursor("pointer")}
          onPointerOut={() => setCursor("")}
        >
          <cylinderGeometry args={[12, 12, 3, 24]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
}
