"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { galaxies, type GalaxyData, type Place, type Planet, type ProjectData } from "@/content/projects";
import { CameraRig } from "./camera-rig";
import { frames, moveLabel, placeOnOrbit, seeded, type Labels } from "./geometry";
import {
  flatVertex,
  galaxyFragment,
  galaxyVertex,
  glowFragment,
  planetFragment,
  ringFragment,
  sunFragment,
  surfaceVertex,
} from "./shaders";

export type SceneProps = {
  place: Place;
  onTravel: (id: string) => void;
  light: boolean;
  still: boolean;
  visible: boolean;
};

const palettes = {
  dark: { orbit: "#f2ede4", orbitOpacity: 0.2, star: "#fff4e2", starOpacity: 0.8, core: "#ffe9c4", galaxyOpacity: 0.95, glow: 0.7 },
  light: { orbit: "#14181c", orbitOpacity: 0.36, star: "#14181c", starOpacity: 0.35, core: "#b3530f", galaxyOpacity: 1, glow: 0.4 },
};

type Palette = (typeof palettes)["dark"];
type Value = RefObject<number>;

// Vetores de rascunho, reaproveitados a cada quadro para não criar lixo na memória.
const labelPoint = new THREE.Vector3();
const parentTurn = new THREE.Quaternion();

function setCursor(value: string) {
  document.body.style.cursor = value;
}

function Spiral({ galaxy, palette, light, clock, near }: { galaxy: GalaxyData; palette: Palette; light: boolean; clock: Value; near: Value }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const dpr = useThree((state) => state.viewport.dpr);

  const geometry = useMemo(() => {
    const random = seeded(galaxy.id.length * 131 + 7);
    const count = 16000;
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

function Glow({ size, color, strength }: { size: number; color: string; strength: number }) {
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

function Surface({ colors, bands, seed, sun }: { colors: Planet["colors"]; bands: number; seed: number; sun: THREE.Vector3 }) {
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

function PlanetBody({
  project,
  galaxy,
  palette,
  active,
  clock,
  labels,
  onTravel,
}: {
  project: ProjectData;
  galaxy: GalaxyData;
  palette: Palette;
  active: boolean;
  clock: Value;
  labels: Labels;
  onTravel: SceneProps["onTravel"];
}) {
  const planet: Planet = project.planet;
  const frame = frames[galaxy.id];
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const moon = useRef<THREE.Mesh>(null);
  const ringUniforms = useMemo(() => ({ uColor: { value: new THREE.Color(planet.colors[1]) } }), [planet]);

  useFrame(({ camera, size }) => {
    const t = clock.current;
    if (group.current) placeOnOrbit(group.current.position, planet, t);
    if (body.current) body.current.rotation.y = t * 0.12;
    if (moon.current) {
      const a = 1 + t * 0.35;
      moon.current.position.set(Math.cos(a) * planet.size * 2, planet.size * 0.3, Math.sin(a) * planet.size * 2);
    }
    placeOnOrbit(labelPoint, planet, t).applyMatrix4(frame.matrix);
    labelPoint.y -= planet.size * (planet.ring ? 2.5 : 1.35);
    moveLabel(labels, project.id, labelPoint, camera, size);
  });

  return (
    <>
      <Orbit radius={planet.orbit} palette={palette} active={active} />
      <group ref={group}>
        <mesh
          onClick={(event) => {
            if (event.delta > 6) return;
            event.stopPropagation();
            onTravel(project.id);
          }}
          onPointerOver={() => setCursor("pointer")}
          onPointerOut={() => setCursor("")}
        >
          {/* Área de clique maior que o planeta, para acertar no celular. */}
          <sphereGeometry args={[planet.size * 1.7, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
        <group rotation={[0.32, 0, 0.24]}>
          <mesh ref={body}>
            <sphereGeometry args={[planet.size, 64, 64]} />
            <Surface colors={planet.colors} bands={planet.bands} seed={planet.orbit} sun={frame.center} />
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
              <sphereGeometry args={[planet.size * 0.22, 32, 32]} />
              <Surface colors={moonColors} bands={0} seed={3} sun={frame.center} />
            </mesh>
          )}
        </group>
      </group>
    </>
  );
}

function GalaxyBody({
  galaxy,
  place,
  palette,
  light,
  still,
  clock,
  labels,
  onTravel,
}: Omit<SceneProps, "visible"> & { galaxy: GalaxyData; palette: Palette; clock: Value; labels: Labels }) {
  const inside = place.galaxy?.id === galaxy.id;
  const near = useRef(0);
  const system = useRef<THREE.Group>(null);
  const core = useRef<THREE.Group>(null);

  // Ao chegar perto, o miolo de estrelas se abre e o sistema de planetas cresce no lugar dele.
  useFrame(({ camera, size }, delta) => {
    const goal = inside ? 1 : 0;
    near.current = still ? goal : near.current + (goal - near.current) * (1 - Math.exp(-Math.min(delta, 0.1) * 2.4));
    if (system.current) {
      system.current.visible = near.current > 0.02;
      system.current.scale.setScalar(Math.max(near.current, 0.001));
    }
    if (core.current) core.current.scale.setScalar(Math.max(1 - near.current, 0.001));
    labelPoint.copy(frames[galaxy.id].center);
    labelPoint.y -= 7;
    moveLabel(labels, galaxy.id, labelPoint, camera, size);
  }, -1);

  return (
    <group position={galaxy.position} rotation={galaxy.tilt}>
      <Spiral galaxy={galaxy} palette={palette} light={light} clock={clock} near={near} />
      <group ref={core}>
        <Glow size={3.4} color={galaxy.color} strength={palette.glow * 0.5} />
        <Glow size={1.5} color={light ? galaxy.color : "#ffdca8"} strength={palette.glow} />
      </group>
      <group ref={system}>
        <Sun palette={palette} clock={clock} />
        {galaxy.projects.map((project) => (
          <PlanetBody
            key={project.id}
            project={project}
            galaxy={galaxy}
            palette={palette}
            active={place.project?.id === project.id}
            clock={clock}
            labels={labels}
            onTravel={onTravel}
          />
        ))}
      </group>
      {!inside && (
        <mesh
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

  // As órbitas desaceleram até parar quando um projeto está aberto.
  useFrame((_, delta) => {
    if (still) return;
    const step = Math.min(delta, 0.1);
    pace.current += ((place.project ? 0 : 1) - pace.current) * (1 - Math.exp(-step * 3));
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

export default function Scene({ visible, ...props }: SceneProps) {
  const t = useTranslations("Galaxies");
  const labels = useRef<HTMLDivElement>(null);
  const { place, onTravel } = props;
  const names: { id: string; name: string }[] = place.project
    ? []
    : place.galaxy
      ? [...place.galaxy.projects]
      : galaxies.map(({ id }) => ({ id, name: t(`${id}.name`) }));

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
      {/* Atalho para o mouse. O mapa da página oferece os mesmos destinos para teclado e leitor de tela. */}
      <div ref={labels} className="pointer-events-none absolute inset-0 overflow-hidden">
        {names.map(({ id, name }) => (
          <button
            key={id}
            type="button"
            tabIndex={-1}
            data-label={id}
            onClick={() => onTravel(id)}
            className={`pointer-events-auto invisible absolute top-0 left-0 cursor-pointer px-2 py-1 whitespace-nowrap hover:text-accent ${
              place.galaxy ? "text-sm font-medium" : "text-sm font-semibold wide sm:text-lg"
            }`}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}
