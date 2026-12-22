"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import type { Look } from "@/content/universe";
import { flatVertex, planetFragment, ringFragment, surfaceVertex } from "./shaders";

function Surface({ colors, bands, seed, sun }: { colors: Look["colors"]; bands: number; seed: number; sun: THREE.Vector3 }) {
  const uniforms = useMemo(
    () => ({
      uLow: { value: new THREE.Color(colors[0]) },
      uMid: { value: new THREE.Color(colors[1]) },
      uHigh: { value: new THREE.Color(colors[2]) },
      uBands: { value: bands },
      uSeed: { value: seed },
      uSun: { value: sun },
    }),
    [colors, bands, seed, sun],
  );
  return <shaderMaterial vertexShader={surfaceVertex} fragmentShader={planetFragment} uniforms={uniforms} />;
}

const moonColors = ["#5d5a56", "#a8a39b", "#e2ddd3"] as const;

/** O desenho de um planeta, com anel e lua quando houver. `sun` é de onde vem a luz. */
export function PlanetModel({ look, seed, sun, clock }: { look: Look; seed: number; sun: THREE.Vector3; clock: RefObject<number> }) {
  const body = useRef<THREE.Mesh>(null);
  const moon = useRef<THREE.Mesh>(null);
  const ringUniforms = useMemo(() => ({ uColor: { value: new THREE.Color(look.colors[1]) } }), [look]);

  useFrame(() => {
    const t = clock.current;
    if (body.current) body.current.rotation.y = t * 0.12;
    if (moon.current) {
      const a = 1 + t * 0.35;
      moon.current.position.set(Math.cos(a) * look.size * 2, look.size * 0.3, Math.sin(a) * look.size * 2);
    }
  });

  return (
    <group rotation={[0.32, 0, 0.24]}>
      <mesh ref={body}>
        <sphereGeometry args={[look.size, 64, 64]} />
        <Surface colors={look.colors} bands={look.bands} seed={seed} sun={sun} />
      </mesh>
      {look.ring && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} scale={look.size}>
          <ringGeometry args={[1.35, 2.3, 96]} />
          <shaderMaterial
            vertexShader={flatVertex}
            fragmentShader={ringFragment}
            uniforms={ringUniforms}
            side={THREE.DoubleSide}
            transparent
            depthWrite={false}
          />
        </mesh>
      )}
      {look.moon && (
        <mesh ref={moon}>
          <sphereGeometry args={[look.size * 0.22, 32, 32]} />
          <Surface colors={moonColors} bands={0} seed={3} sun={sun} />
        </mesh>
      )}
    </group>
  );
}
