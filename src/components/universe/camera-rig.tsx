"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { juan, projectStops, type Place, type ProjectStop } from "@/content/universe";
import { constellations, frames, placeOnOrbit } from "./geometry";

const up = new THREE.Vector3(0, 1, 0);
const target = new THREE.Vector3();
const side = new THREE.Vector3();
const inward = new THREE.Vector3();
const offset = new THREE.Vector3();

type View = { eye: THREE.Vector3; look: THREE.Vector3 };

const newView = (): View => ({ eye: new THREE.Vector3(), look: new THREE.Vector3() });

/** Onde a câmera deve ficar e para onde deve olhar em cada lugar da visita. */
function frameView(view: View, place: Place, time: number, wide: boolean) {
  const { eye, look } = view;

  if (!place.galaxy) {
    if (wide) {
      eye.set(2, 34, 78);
      look.set(-3, 0, -8);
    } else {
      // Na tela em pé, este ângulo distribui as galáxias acima do texto.
      eye.set(23, 133, 172);
      look.set(23, -56, -35);
    }
    return;
  }

  const frame = frames[place.galaxy.id];

  if (!place.stop) {
    if (wide) {
      eye.set(-1.5, 8.6, 18.5);
      look.set(-4.9, -0.4, 0);
    } else {
      eye.set(0, 20, 37);
      look.set(0, -7.6, 0);
    }
    // A constelação ocupa mais altura que o sistema solar: sobe um pouco na tela.
    if (place.galaxy.kind === "project") look.y -= 1.7;
    eye.add(frame.center);
    look.add(frame.center);
    return;
  }

  if (place.galaxy.kind === "project") {
    // De fora para dentro: a estrela na frente, à direita do texto, e o planeta do projeto ao fundo.
    const index = projectStops.indexOf(place.stop as ProjectStop);
    target.copy(constellations[place.galaxy.id][index]).applyMatrix4(frame.matrix);
    inward.copy(frame.center).sub(target).normalize();
    side.copy(inward).cross(up).normalize();
    eye
      .copy(target)
      .addScaledVector(inward, wide ? -5 : -8)
      .addScaledVector(side, wide ? -2.2 : -2.6)
      .addScaledVector(up, 1.6);
    look.copy(target).addScaledVector(inward, 1.5);
    if (wide) look.addScaledVector(side, -1.6);
    else look.addScaledVector(up, -2.3);
    return;
  }

  // Do lado do planeta iluminado pela estrela, com ele à direita do texto.
  const planet = juan.stops.find(({ id }) => id === place.stop) ?? juan.stops[0];
  const { size } = planet.look;
  placeOnOrbit(target, planet.orbit, time).applyMatrix4(frame.matrix);
  inward.copy(frame.center).sub(target).normalize();
  side.copy(inward).cross(up).normalize();
  const distance = size * (wide ? 6 : 8.5);
  eye
    .copy(target)
    .addScaledVector(inward, distance * 0.62)
    .addScaledVector(side, distance * 0.72)
    .addScaledVector(up, distance * 0.3);
  look.copy(target);
  if (wide) look.addScaledVector(side.copy(target).sub(eye).cross(up).normalize(), -size * 1.9);
  else look.addScaledVector(up, -size * 1.7);
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2);

export function CameraRig({ place, still, clock }: { place: Place; still: boolean; clock: RefObject<number> }) {
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const goal = useRef(newView());
  const from = useRef(newView());
  const now = useRef(newView());
  const trip = useRef<{ place: Place | null; progress: number }>({ place: null, progress: 1 });
  const drag = useRef({ yaw: 0, pitch: 0 });

  useEffect(() => {
    const canvas = gl.domElement;
    let last: { x: number; y: number } | null = null;

    const down = (event: PointerEvent) => {
      last = { x: event.clientX, y: event.clientY };
    };
    const move = (event: PointerEvent) => {
      if (!last) return;
      drag.current.yaw -= (event.clientX - last.x) * 0.005;
      drag.current.pitch = THREE.MathUtils.clamp(drag.current.pitch + (event.clientY - last.y) * 0.003, -0.35, 0.6);
      last = { x: event.clientX, y: event.clientY };
      invalidate();
    };
    const stop = () => {
      last = null;
    };

    canvas.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      canvas.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [gl, invalidate]);

  useFrame(({ camera, size }, delta) => {
    const step = Math.min(delta, 0.1);
    const { eye, look } = now.current;

    if (trip.current.place !== place) {
      const first = trip.current.place === null;
      trip.current = { place, progress: first || still ? 1 : 0 };
      from.current.eye.copy(eye);
      from.current.look.copy(look);
      if (still) drag.current = { yaw: 0, pitch: 0 };
    }

    frameView(goal.current, place, clock.current, size.width >= 1024);

    if (trip.current.progress < 1) {
      trip.current.progress = Math.min(trip.current.progress + step / 1.9, 1);
      const t = ease(trip.current.progress);
      eye.lerpVectors(from.current.eye, goal.current.eye, t);
      look.lerpVectors(from.current.look, goal.current.look, t);
      drag.current.yaw *= Math.exp(-step * 4);
      drag.current.pitch *= Math.exp(-step * 4);
    } else {
      eye.copy(goal.current.eye);
      look.copy(goal.current.look);
    }

    offset.copy(eye).sub(look);
    side.copy(offset).cross(up).normalize();
    offset.applyAxisAngle(side, -drag.current.pitch).applyAxisAngle(up, drag.current.yaw);
    camera.position.copy(look).add(offset);
    camera.lookAt(look);
    camera.updateMatrixWorld();
  }, -2);

  return null;
}
