"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { projects, type Planet, type ProjectId } from "@/content/projects";
import { flatVertex, glowFragment, planetFragment, ringFragment, sunFragment, surfaceVertex } from "./shaders";

export type SceneProps = {
  selected: ProjectId | null;
  onSelect: (id: ProjectId | null) => void;
  light: boolean;
  still: boolean;
  visible: boolean;
};

const palettes = {
  dark: { orbit: "#f2ede4", orbitOpacity: 0.17, star: "#fff4e2", starOpacity: 0.85, rock: "#a08f7c", glow: 0.75 },
  light: { orbit: "#14181c", orbitOpacity: 0.34, star: "#14181c", starOpacity: 0.4, rock: "#5d6266", glow: 0.4 },
};

// Sorteio com semente: o céu sai igual em toda visita.
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

function placeOnOrbit(target: THREE.Vector3, planet: Planet, time: number) {
  const angle = planet.start + time * planet.speed;
  return target.set(Math.cos(angle) * planet.orbit, 0, Math.sin(angle) * planet.orbit);
}

type Clock = { current: number };
type Labels = RefObject<HTMLDivElement | null>;

const anchor = new THREE.Vector3();

function Sun({ glow, clock }: { glow: number; clock: Clock }) {
  const surface = useRef<THREE.ShaderMaterial>(null);
  const halo = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const glowUniforms = useMemo(() => ({ uStrength: { value: glow } }), [glow]);

  useFrame(({ camera }) => {
    if (surface.current) surface.current.uniforms.uTime.value = clock.current;
    halo.current?.quaternion.copy(camera.quaternion);
  });

  return (
    <>
      <mesh>
        <sphereGeometry args={[1.45, 64, 64]} />
        <shaderMaterial ref={surface} vertexShader={surfaceVertex} fragmentShader={sunFragment} uniforms={uniforms} />
      </mesh>
      <mesh ref={halo}>
        <planeGeometry args={[10, 10]} />
        <shaderMaterial
          key={glow}
          vertexShader={flatVertex}
          fragmentShader={glowFragment}
          uniforms={glowUniforms}
          transparent
          depthWrite={false}
        />
      </mesh>
    </>
  );
}

function Orbit({ radius, color, opacity }: { radius: number; color: string; opacity: number }) {
  const geometry = useMemo(() => {
    const points = new THREE.EllipseCurve(0, 0, radius, radius).getPoints(180);
    return new THREE.BufferGeometry().setFromPoints(points.map((p) => new THREE.Vector3(p.x, 0, p.y)));
  }, [radius]);

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineLoop>
  );
}

function PlanetBody({
  project,
  clock,
  labels,
  onSelect,
}: {
  project: (typeof projects)[number];
  clock: Clock;
  labels: Labels;
  onSelect: SceneProps["onSelect"];
}) {
  const planet: Planet = project.planet;
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const moon = useRef<THREE.Mesh>(null);
  const uniforms = useMemo(
    () => ({
      uLow: { value: new THREE.Color(planet.colors[0]) },
      uMid: { value: new THREE.Color(planet.colors[1]) },
      uHigh: { value: new THREE.Color(planet.colors[2]) },
      uBands: { value: planet.bands },
      uSeed: { value: planet.orbit },
    }),
    [planet],
  );
  const ringUniforms = useMemo(() => ({ uColor: { value: new THREE.Color(planet.colors[1]) } }), [planet]);

  useFrame(({ camera, size }) => {
    const t = clock.current;
    if (group.current) placeOnOrbit(group.current.position, planet, t);
    const label = labels.current?.querySelector<HTMLElement>(`[data-planet="${project.id}"]`);
    if (label && group.current) {
      anchor.copy(group.current.position);
      anchor.y -= planet.size * (planet.ring ? 1.7 : 1.35);
      anchor.project(camera);
      const x = ((anchor.x + 1) / 2) * size.width;
      const y = ((1 - anchor.y) / 2) * size.height;
      label.style.transform = `translate(${x}px, ${y}px) translateX(-50%)`;
    }
    if (body.current) body.current.rotation.y = t * 0.12;
    if (moon.current) {
      const a = 1 + t * 0.35;
      moon.current.position.set(Math.cos(a) * planet.size * 2, planet.size * 0.3, Math.sin(a) * planet.size * 2);
    }
  });

  return (
    <group ref={group}>
      <mesh
        onClick={(event) => {
          event.stopPropagation();
          onSelect(project.id);
        }}
        onPointerOver={() => {
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          document.body.style.cursor = "";
        }}
      >
        {/* Área de clique maior que o planeta, para acertar no celular. */}
        <sphereGeometry args={[planet.size * 1.7, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <group rotation={[0.32, 0, 0.24]}>
        <mesh ref={body}>
          <sphereGeometry args={[planet.size, 64, 64]} />
          <shaderMaterial vertexShader={surfaceVertex} fragmentShader={planetFragment} uniforms={uniforms} />
        </mesh>
        {planet.ring && (
          <mesh rotation={[-Math.PI / 2, 0, 0]} scale={planet.size}>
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
        {planet.moon && (
          <mesh ref={moon}>
            <sphereGeometry args={[planet.size * 0.22, 24, 24]} />
            <meshStandardMaterial color="#cfc8bd" roughness={1} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function AsteroidBelt({ color, clock }: { color: string; clock: Clock }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const count = 520;

  useLayoutEffect(() => {
    const random = seeded(42);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = 12 + (random() + random() - 1) * 0.9;
      dummy.position.set(Math.cos(angle) * radius, (random() - 0.5) * 0.45, Math.sin(angle) * radius);
      dummy.rotation.set(random() * 6, random() * 6, random() * 6);
      dummy.scale.setScalar(0.016 + random() ** 4 * 0.07);
      dummy.updateMatrix();
      mesh.current?.setMatrixAt(i, dummy.matrix);
    }
    if (mesh.current) mesh.current.instanceMatrix.needsUpdate = true;
  }, []);

  useFrame(() => {
    if (mesh.current) mesh.current.rotation.y = -clock.current * 0.012;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, count]} frustumCulled={false}>
      <icosahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color={color} flatShading roughness={1} />
    </instancedMesh>
  );
}

function Stars({ color, opacity }: { color: string; opacity: number }) {
  const [small, large] = useMemo(() => {
    const random = seeded(7);
    const cloud = (count: number) => {
      const positions = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const y = random() * 2 - 1;
        const angle = random() * Math.PI * 2;
        const flat = Math.sqrt(1 - y * y);
        positions.set([Math.cos(angle) * flat * 70, y * 70, Math.sin(angle) * flat * 70], i * 3);
      }
      return new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(positions, 3));
    };
    return [cloud(1500), cloud(130)];
  }, []);

  return (
    <>
      <points geometry={small}>
        <pointsMaterial color={color} size={1.3} sizeAttenuation={false} transparent opacity={opacity * 0.6} />
      </points>
      <points geometry={large}>
        <pointsMaterial color={color} size={2.6} sizeAttenuation={false} transparent opacity={opacity} />
      </points>
    </>
  );
}

const up = new THREE.Vector3(0, 1, 0);

function CameraRig({ selected, still, clock }: { selected: ProjectId | null; still: boolean; clock: Clock }) {
  const view = useRef({ eye: new THREE.Vector3(0, 9, 24), look: new THREE.Vector3(), ready: false });
  const goal = useRef({ eye: new THREE.Vector3(), look: new THREE.Vector3(), planet: new THREE.Vector3() });

  useFrame(({ camera, size, pointer }, delta) => {
    const { eye, look, planet } = goal.current;
    const wide = size.width >= 1024;
    const project = projects.find((p) => p.id === selected);

    if (project) {
      placeOnOrbit(planet, project.planet, clock.current);
      const inward = planet.clone().normalize().negate();
      const side = inward.clone().cross(up);
      const distance = project.planet.size * (wide ? 6 : 8.5);
      eye
        .copy(planet)
        .addScaledVector(inward, distance * 0.62)
        .addScaledVector(side, distance * 0.72)
        .addScaledVector(up, distance * 0.3);
      const right = planet.clone().sub(eye).cross(up).normalize();
      look.copy(planet);
      if (wide) look.addScaledVector(right, -project.planet.size * 1.9);
      else look.addScaledVector(up, -project.planet.size * 1.7);
    } else if (wide) {
      eye.set(-1.5 + (still ? 0 : pointer.x * 0.8), 7.6 + (still ? 0 : pointer.y * 0.5), 16.5);
      look.set(-4.4, -0.6, 0);
    } else {
      eye.set(0, 18, 29);
      look.set(0, -5.8, 0);
    }

    const current = view.current;
    const ease = still || !current.ready ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * 2.6);
    current.ready = true;
    current.eye.lerp(eye, ease);
    current.look.lerp(look, ease);
    camera.position.copy(current.eye);
    camera.lookAt(current.look);
    camera.updateMatrixWorld();
  }, -2);

  return null;
}

function System({ selected, onSelect, light, still, labels }: Omit<SceneProps, "visible"> & { labels: Labels }) {
  const clock = useRef(0);
  const pace = useRef(1);
  const invalidate = useThree((state) => state.invalidate);
  const palette = light ? palettes.light : palettes.dark;

  useEffect(() => {
    invalidate();
  }, [selected, light, invalidate]);

  useEffect(() => () => void (document.body.style.cursor = ""), []);

  // As órbitas desaceleram até parar quando um projeto está aberto.
  useFrame((_, delta) => {
    if (still) return;
    const step = Math.min(delta, 0.1);
    pace.current += ((selected ? 0 : 1) - pace.current) * (1 - Math.exp(-step * 3));
    clock.current += step * pace.current;
  }, -3);

  return (
    <>
      <CameraRig selected={selected} still={still} clock={clock} />
      <ambientLight intensity={0.35} />
      <pointLight intensity={2.6} decay={0} />
      <Stars color={palette.star} opacity={palette.starOpacity} />
      <Sun glow={palette.glow} clock={clock} />
      {projects.map((project) => (
        <group key={project.id}>
          <Orbit radius={project.planet.orbit} color={palette.orbit} opacity={palette.orbitOpacity} />
          <PlanetBody project={project} clock={clock} labels={labels} onSelect={onSelect} />
        </group>
      ))}
      <AsteroidBelt color={palette.rock} clock={clock} />
    </>
  );
}

export default function Scene({ visible, ...props }: SceneProps) {
  const labels = useRef<HTMLDivElement>(null);

  return (
    <>
      <Canvas
        flat
        dpr={[1, 1.75]}
        frameloop={!visible ? "never" : props.still ? "demand" : "always"}
        camera={{ fov: 42, near: 0.05, far: 160, position: [0, 9, 24] }}
        gl={{ antialias: true, alpha: true }}
        onPointerMissed={() => props.onSelect(null)}
      >
        <System {...props} labels={labels} />
      </Canvas>
      <div
        ref={labels}
        className={`pointer-events-none absolute inset-0 text-sm font-medium transition-opacity max-sm:hidden ${props.selected ? "opacity-0" : ""}`}
      >
        {projects.map((project) => (
          <span key={project.id} data-planet={project.id} className="absolute top-0 left-0 whitespace-nowrap">
            {project.name}
          </span>
        ))}
      </div>
    </>
  );
}
