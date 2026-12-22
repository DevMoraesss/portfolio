"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { projectStops, type Look, type Project, type ProjectStop } from "@/content/universe";
import { constellations, frames, moveLabel, type Labels } from "./geometry";
import { Glow } from "./glow";
import { setCursor, type Palette } from "./palette";
import { PlanetModel } from "./planet";

const labelPoint = new THREE.Vector3();

type Props = {
  project: Project;
  active: ProjectStop | null;
  palette: Palette;
  light: boolean;
  clock: RefObject<number>;
  labels: Labels;
  onTravel: (path: string) => void;
};

function Star({ project, stop, index, active, palette, light, labels, onTravel }: Omit<Props, "active" | "clock"> & { stop: ProjectStop; index: number; active: boolean }) {
  const path = `${project.id}/${stop}`;
  const position = constellations[project.id][index];

  useFrame(({ camera, size }) => {
    labelPoint.copy(position).applyMatrix4(frames[project.id].matrix);
    labelPoint.y -= 0.5;
    moveLabel(labels, path, labelPoint, camera, size);
  });

  return (
    <group position={position}>
      <mesh
        onClick={(event) => {
          if (event.delta > 6) return;
          event.stopPropagation();
          onTravel(path);
        }}
        onPointerOver={() => setCursor("pointer")}
        onPointerOut={() => setCursor("")}
      >
        <sphereGeometry args={[0.8, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[active ? 0.13 : 0.15, 32, 32]} />
        <meshBasicMaterial color={light ? project.look.colors[0] : "#fffaf0"} />
      </mesh>
      <Glow size={active ? 0.3 : 0.24} color={project.color} strength={palette.glow * 1.3} />
    </group>
  );
}

/** A galáxia de um projeto: o planeta dele no centro e uma estrela para cada parte da história. */
export function Constellation({ project, active, clock, ...props }: Props) {
  const points = constellations[project.id];
  const packet = useRef<THREE.Mesh>(null);
  const look: Look = project.look;
  const sun = useMemo(() => frames[project.id].center.clone().add(new THREE.Vector3(-9, 7, 14)), [project]);
  const geometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);

  // Um ponto de luz percorre a linha na ordem em que a história é contada.
  useFrame(() => {
    const along = (clock.current * 0.5) % (points.length - 1);
    const from = Math.floor(along);
    packet.current?.position.lerpVectors(points[from], points[from + 1], along - from);
  });

  return (
    <>
      <PlanetModel look={look} seed={look.size * 5 + project.id.length} sun={sun} clock={clock} />
      <threeLine geometry={geometry}>
        <lineBasicMaterial color={props.light ? props.palette.orbit : project.color} transparent opacity={0.55} />
      </threeLine>
      <mesh ref={packet}>
        <sphereGeometry args={[0.07, 12, 12]} />
        <meshBasicMaterial color={project.color} />
      </mesh>
      {projectStops.map((stop, index) => (
        <Star key={stop} project={project} stop={stop} index={index} active={stop === active} {...props} />
      ))}
    </>
  );
}
