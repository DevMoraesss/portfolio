"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { juan, type Juan, type JuanStop, type Look } from "@/content/universe";
import { frames, moveLabel, placeOnOrbit, type Labels } from "./geometry";
import { Glow } from "./glow";
import { setCursor, type Palette } from "./palette";
import { PlanetModel } from "./planet";
import { sunFragment, surfaceVertex } from "./shaders";

type Value = RefObject<number>;

const labelPoint = new THREE.Vector3();

function Sun({ palette, clock }: { palette: Palette; clock: Value }) {
  const surface = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);

  useFrame(() => {
    if (surface.current) surface.current.uniforms.uTime.value = clock.current;
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={[1.35, 64, 64]} />
        <shaderMaterial ref={surface} vertexShader={surfaceVertex} fragmentShader={sunFragment} uniforms={uniforms} />
      </mesh>
      <Glow size={1} color="#ff8f3a" strength={palette.glow} />
    </>
  );
}

function Orbit({ radius, palette, active }: { radius: number; palette: Palette; active: boolean }) {
  const geometry = useMemo(() => {
    const points = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(180);
    return new THREE.BufferGeometry().setFromPoints(points.map((p) => new THREE.Vector3(p.x, 0, p.y)));
  }, [radius]);

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial color={palette.orbit} transparent opacity={palette.orbitOpacity * (active ? 2.4 : 1)} />
    </lineLoop>
  );
}

type PlanetProps = {
  stop: Juan["stops"][number];
  active: boolean;
  palette: Palette;
  clock: Value;
  labels: Labels;
  onTravel: (path: string) => void;
};

function OrbitingPlanet({ stop, active, palette, clock, labels, onTravel }: PlanetProps) {
  const look: Look = stop.look;
  const path = `juan/${stop.id}`;
  const group = useRef<THREE.Group>(null);

  useFrame(({ camera, size }) => {
    if (group.current) placeOnOrbit(group.current.position, stop.orbit, clock.current);
    placeOnOrbit(labelPoint, stop.orbit, clock.current).applyMatrix4(frames.juan.matrix);
    labelPoint.y -= look.size * (look.ring ? 2.5 : 1.35);
    moveLabel(labels, path, labelPoint, camera, size);
  });

  return (
    <>
      <Orbit radius={stop.orbit.radius} palette={palette} active={active} />
      <group ref={group}>
        <mesh
          onClick={(event) => {
            if (event.delta > 6) return;
            event.stopPropagation();
            onTravel(path);
          }}
          onPointerOver={() => setCursor("pointer")}
          onPointerOut={() => setCursor("")}
        >
          {/* Área de clique maior que o planeta, para acertar no celular. */}
          <sphereGeometry args={[look.size * 1.7, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <PlanetModel look={look} seed={stop.orbit.radius} sun={frames.juan.center} clock={clock} />
      </group>
    </>
  );
}

/** A galáxia do Juan: uma estrela no centro e um planeta para cada parte da história dele. */
export function SolarSystem({ active, ...props }: Omit<PlanetProps, "stop" | "active"> & { active: JuanStop | null }) {
  return (
    <>
      <Sun palette={props.palette} clock={props.clock} />
      {juan.stops.map((stop) => (
        <OrbitingPlanet key={stop.id} stop={stop} active={stop.id === active} {...props} />
      ))}
    </>
  );
}
