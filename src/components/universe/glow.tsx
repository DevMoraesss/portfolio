"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { flatVertex, glowFragment } from "./shaders";

const parentTurn = new THREE.Quaternion();

export function Glow({ size, color, strength }: { size: number; color: string; strength: number }) {
  const halo = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({ uStrength: { value: strength }, uTint: { value: new THREE.Color(color) } }),
    [strength, color],
  );

  // O brilho é um quadrado que sempre olha para a câmera.
  useFrame(({ camera }) => {
    if (!halo.current?.parent) return;
    halo.current.parent.getWorldQuaternion(parentTurn).invert();
    halo.current.quaternion.copy(parentTurn).multiply(camera.quaternion);
  });

  return (
    <mesh ref={halo} scale={size}>
      <planeGeometry args={[10, 10]} />
      <shaderMaterial
        key={strength}
        vertexShader={flatVertex}
        fragmentShader={glowFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </mesh>
  );
}
