"use client";

import { Canvas, extend, useFrame, useThree, type ThreeElement } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { findPlace, galaxies, juan, pathOf, projectStops, type Place } from "@/content/universe";
import { usePlaceName } from "../panels";
import { CameraRig } from "./camera-rig";
import { GalaxyBody } from "./galaxy";
import { seeded, type Labels } from "./geometry";
import { palettes, setCursor, type Palette } from "./palette";

// Em JSX, <line> é a linha do SVG. Este apelido aponta para a linha do Three.js.
extend({ ThreeLine: THREE.Line });

declare module "@react-three/fiber" {
  interface ThreeElements {
    threeLine: ThreeElement<typeof THREE.Line>;
  }
}

export type SceneProps = {
  place: Place;
  onTravel: (path: string) => void;
  light: boolean;
  still: boolean;
  visible: boolean;
};

function Stars({ palette }: { palette: Palette }) {
  const [small, large] = useMemo(() => {
    const random = seeded(7);
    const cloud = (count: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const y = random() * 2 - 1;
        const angle = random() * Math.PI * 2;
        const flat = Math.sqrt(1 - y * y);
        positions.set([Math.cos(angle) * flat * 400, y * 400, Math.sin(angle) * flat * 400], i * 3);
      }
      return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(positions, 3));
    };
    return [cloud(1500), cloud(130)];
  }, []);

  return (
    <>
      <points geometry={small}>
        <pointsMaterial color={palette.star} size={1.3} sizeAttenuation={false} transparent opacity={palette.starOpacity * 0.6} />
      </points>
      <points geometry={large}>
        <pointsMaterial color={palette.star} size={2.4} sizeAttenuation={false} transparent opacity={palette.starOpacity} />
      </points>
    </>
  );
}

function Universe({ labels, ...props }: Omit<SceneProps, "visible"> & { labels: Labels }) {
  const { place, light, still } = props;
  const clock = useRef(0);
  const pace = useRef(1);
  const invalidate = useThree((state) => state.invalidate);
  const palette = light ? palettes.light : palettes.dark;

  useEffect(() => {
    invalidate();
    setCursor("");
    return () => setCursor("");
  }, [place, light, invalidate]);

  // As órbitas desaceleram até parar quando um planeta ou estrela está aberto.
  useFrame((_, delta) => {
    if (still) return;
    const step = Math.min(delta, 0.1);
    pace.current += ((place.stop ? 0 : 1) - pace.current) * (1 - Math.exp(-step * 3));
    clock.current += step * pace.current;
  }, -3);

  return (
    <>
      <CameraRig place={place} still={still} clock={clock} />
      <Stars palette={palette} />
      {galaxies.map((galaxy) => (
        <GalaxyBody key={galaxy.id} galaxy={galaxy} palette={palette} clock={clock} labels={labels} {...props} />
      ))}
    </>
  );
}

function labelPaths({ galaxy, stop }: Place): string[] {
  if (stop) return [];
  if (!galaxy) return galaxies.map(({ id }) => id);
  return (galaxy.kind === "juan" ? juan.stops.map(({ id }) => id) : projectStops).map((id) => `${galaxy.id}/${id}`);
}

export default function Scene({ visible, ...props }: SceneProps) {
  const labels = useRef<HTMLDivElement>(null);
  const nameOf = usePlaceName();
  const { place, onTravel } = props;

  return (
    <>
      <Canvas
        flat
        dpr={[1, 1.75]}
        frameloop={!visible ? "never" : props.still ? "demand" : "always"}
        camera={{ fov: 42, near: 0.1, far: 900, position: [0, 60, 150] }}
        gl={{ antialias: true, alpha: true }}
      >
        <Universe {...props} labels={labels} />
      </Canvas>
      {/* Atalho para o mouse. Os links da página oferecem os mesmos destinos para teclado e leitor de tela. */}
      <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden">
        {labelPaths(place).map((path) => (
          <button
            key={path}
            type="button"
            tabIndex={-1}
            data-label={path}
            onClick={() => onTravel(pathOf(findPlace(path)))}
            className={`pointer-events-auto invisible absolute top-0 left-0 cursor-pointer px-2 py-1 font-medium whitespace-nowrap hover:text-accent ${
              path === "juan" ? "text-base font-bold wide sm:text-xl" : "text-xs sm:text-sm"
            }`}
          >
            {nameOf(findPlace(path))}
          </button>
        ))}
      </div>
    </>
  );
}
