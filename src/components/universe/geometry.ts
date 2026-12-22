import type { RefObject } from "react";
import * as THREE from "three";
import { galaxies, type GalaxyId, type Planet } from "@/content/projects";

/** Sorteio com semente: o céu sai igual em toda visita. */
export function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

/** Posição e inclinação de cada galáxia, para converter um ponto dela em ponto do universo. */
export const frames = Object.fromEntries(
  galaxies.map((galaxy) => {
    const center = new THREE.Vector3(...galaxy.position);
    const rotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(...galaxy.tilt));
    return [galaxy.id, { center, matrix: new THREE.Matrix4().compose(center, rotation, new THREE.Vector3(1, 1, 1)) }];
  }),
) as Record<GalaxyId, { center: THREE.Vector3; matrix: THREE.Matrix4 }>;

export function placeOnOrbit(target: THREE.Vector3, planet: Planet, time: number) {
  const angle = planet.start + time * planet.speed;
  return target.set(Math.cos(angle) * planet.orbit, 0, Math.sin(angle) * planet.orbit);
}

export type Labels = RefObject<HTMLDivElement | null>;

const anchor = new THREE.Vector3();

/** Leva a etiqueta HTML até o ponto da tela em que o objeto 3D aparece. */
export function moveLabel(labels: Labels, id: string, point: THREE.Vector3, camera: THREE.Camera, size: { width: number; height: number }) {
  const label = labels.current?.querySelector<HTMLElement>(`[data-label="${id}"]`);
  if (!label) return;
  anchor.copy(point).project(camera);
  const half = label.offsetWidth / 2;
  const x = THREE.MathUtils.clamp(((anchor.x + 1) / 2) * size.width, half, size.width - half);
  const y = ((1 - anchor.y) / 2) * size.height;
  label.style.visibility = anchor.z < 1 && Math.abs(anchor.x) < 1 ? "visible" : "hidden";
  label.style.transform = `translate(${x}px, ${y}px) translateX(-50%)`;
}
